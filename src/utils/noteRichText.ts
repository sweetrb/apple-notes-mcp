import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { homedir } from "node:os";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { checklistRunLineStart } from "./checklistRuns.js";
import { uniqueById } from "./uniqueById.js";
import { namedReferenceText } from "./htmlEntities.js";
import {
  decodeMessage,
  decodeVarint,
  decodeWireFields,
  embeddedMessage,
  getField,
  getFields,
  stringValue,
  varintValue,
  type WireField,
} from "./protobuf.js";

export interface NoteLink {
  start: number;
  length: number;
  text: string;
  url: string;
}
export interface RichNote {
  text: string;
  links: NoteLink[];
  nativeTags: string[];
  nativeObjectIds: string[];
  hasNativeObjects: boolean;
  hasChecklist: boolean;
  revision: string;
  nativeTagObjectIds?: Record<string, string[]>;
  objects?: Array<{ id: string; type: string; start: number; length: number }>;
  checklistItems?: Array<{ id: string; text: string; done: boolean; start: number }>;
  /**
   * Attribute runs in text order. `signature` is the comparable formatting of
   * the run; `paragraphStyle` (0 Title, 1 Heading, 2 Subheading, 3 Body,
   * 4 Monospaced, 100-103 lists), `blockQuote` and `highlight` are decoded
   * from the same run for callers that check a specific native style.
   */
  styleRuns?: Array<{
    start: number;
    length: number;
    signature: string;
    paragraphStyle?: number;
    blockQuote?: boolean;
    highlight?: boolean;
    /** Full native attribute accounting, including fields hidden by first-value summaries. */
    nativeSemantics?: {
      complete: boolean;
      unknown: boolean;
      structuredParagraph: boolean;
      links: boolean;
      objects: Array<{ id: string; type: string }>;
    };
  }>;
  /**
   * Formatting present in the stored body that Notes' AppleScript HTML
   * (`body of note`) does not carry, so a full-body rewrite would silently drop
   * it (#189): `superscript` / `subscript` (attribute-run field 8), `alignment`
   * (a non-left paragraph alignment) and `highlight` (field 14). Present only
   * when non-empty.
   */
  htmlLossyFormatting?: HtmlLossyFormatting[];
  objectData?: Array<{
    id: string;
    pk: number;
    type: string;
    mergeable: string;
    view: number | null;
    /** Raw stored tag/object label; normalized tag names alone cannot detect a label change. */
    altText?: string | null;
  }>;
  /** False when duplicate database rows disagree about an object's stored payload. */
  nativeObjectDataComplete?: boolean;
}
/** Stored formatting that a full-body AppleScript rewrite cannot reproduce. */
export type HtmlLossyFormatting = "superscript" | "subscript" | "alignment" | "highlight";
const HTML_LOSSY_ORDER: HtmlLossyFormatting[] = [
  "superscript",
  "subscript",
  "alignment",
  "highlight",
];

export interface RichRead {
  content: string;
  links: NoteLink[];
  nativeTags: string[];
  complete: boolean;
  writable: boolean;
  revision: string;
  warning?: string;
}

const dbPath = join(homedir(), "Library/Group Containers/group.com.apple.notes/NoteStore.sqlite");
const safeUrl = (url: string) =>
  /^(?:https?:\/\/|notes:\/\/|applenotes:|mailto:)/i.test(url) &&
  !Array.from(url).some((char) => char.charCodeAt(0) < 32);
const escapeAttribute = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const normalized = (text: string) => text.replace(/[\s\ufffc]/gu, "");

function styleValue(field: ReturnType<typeof decodeMessage>[number]): unknown {
  if (!(field.value instanceof Uint8Array)) return field.value;
  if (field.fieldNumber === 2) {
    // Notes regenerates paragraph IDs on the first native edit of imported HTML.
    // ParagraphStyle field 9 is a 16-byte paragraph UUID, not visual formatting:
    // https://github.com/shareup/nanotes/blob/main/notestore.proto
    // Keep every other field (including checklist identity/state and unknowns).
    // Keep raw bytes for all other fields, including fixed-width/unknown fields
    // that the general purpose decoder skips. Malformed input stays conservative.
    const data = field.value,
      kept: Uint8Array[] = [];
    let offset = 0;
    try {
      while (offset < data.length) {
        const start = offset;
        let tag: number,
          length = -1;
        [tag, offset] = decodeVarint(data, offset);
        const wire = tag & 7;
        if (wire === 0) [, offset] = decodeVarint(data, offset);
        else if (wire === 1) offset += 8;
        else if (wire === 5) offset += 4;
        else if (wire === 2) {
          [length, offset] = decodeVarint(data, offset);
          if (length < 0) return Buffer.from(data).toString("hex");
          offset += length;
        } else return Buffer.from(data).toString("hex");
        if (offset > data.length) return Buffer.from(data).toString("hex");
        if (!(tag >>> 3 === 9 && wire === 2 && length === 16)) kept.push(data.slice(start, offset));
      }
      return Buffer.concat(kept).toString("hex");
    } catch {
      return Buffer.from(data).toString("hex");
    }
  }
  return Buffer.from(field.value).toString("hex");
}

/** Keep unknown and fixed-width attributes too; only length and regenerated paragraph IDs vary. */
function storedStyleSignature(data: Uint8Array): string {
  return JSON.stringify(
    decodeWireFields(data)
      .filter((field) => field.fieldNumber !== 1)
      .map((field) => [
        field.fieldNumber,
        field.wireType,
        field.bytes
          ? styleValue({
              fieldNumber: field.fieldNumber,
              wireType: field.wireType,
              value: field.bytes,
            })
          : field.varint!.toString(),
      ])
  );
}

/** Account for singular native messages without making a lossy summary look unambiguous. */
function nativeRunSemantics(
  data: Uint8Array
): NonNullable<NonNullable<RichNote["styleRuns"]>[number]["nativeSemantics"]> {
  const result = {
    complete: true,
    unknown: false,
    structuredParagraph: false,
    links: false,
    objects: [] as Array<{ id: string; type: string }>,
  };
  const check = (fields: WireField[], schema: Record<number, number>) => {
    const seen = new Set<number>();
    for (const field of fields) {
      if (!Object.hasOwn(schema, field.fieldNumber)) result.unknown = true;
      else if (seen.has(field.fieldNumber) || field.wireType !== schema[field.fieldNumber])
        result.complete = false;
      seen.add(field.fieldNumber);
    }
  };
  const nested = (field: WireField) => {
    if (field.wireType !== 2 || !field.bytes) {
      result.complete = false;
      return [];
    }
    return decodeWireFields(field.bytes);
  };
  try {
    const fields = decodeWireFields(data);
    check(fields, { 1: 0, 2: 2, 3: 2, 5: 0, 6: 0, 7: 0, 8: 0, 9: 2, 10: 2, 12: 2, 14: 0 });
    if (fields.filter((f) => f.fieldNumber === 1).length !== 1) result.complete = false;
    result.links = fields.some((f) => f.fieldNumber === 9);
    for (const field of fields) {
      if (field.fieldNumber === 2) {
        const paragraph = nested(field);
        check(paragraph, { 1: 0, 2: 0, 4: 0, 5: 2, 8: 0, 9: 2 });
        for (const style of paragraph.filter((f) => f.fieldNumber === 1)) {
          const type =
            style.varint === undefined ? undefined : Number(BigInt.asIntN(64, style.varint));
          if (type !== undefined && type >= 100 && type <= 103) result.structuredParagraph = true;
          else if (type === undefined || ![-1, 0, 1, 2, 3, 4].includes(type)) result.unknown = true;
        }
        for (const uuid of paragraph.filter((f) => f.fieldNumber === 9))
          if (uuid.bytes?.length !== 16) result.complete = false;
        for (const todo of paragraph.filter((f) => f.fieldNumber === 5)) {
          result.structuredParagraph = true;
          const item = nested(todo);
          check(item, { 1: 2, 2: 0 });
          const id = item.filter((f) => f.fieldNumber === 1);
          if (id.length !== 1 || id[0].bytes?.length !== 16) result.complete = false;
        }
      } else if (field.fieldNumber === 3) check(nested(field), { 1: 2, 2: 5, 3: 0 });
      else if (field.fieldNumber === 10) check(nested(field), { 1: 5, 2: 5, 3: 5, 4: 5 });
      else if (field.fieldNumber === 12) {
        const attachment = nested(field);
        check(attachment, { 1: 2, 2: 2 });
        const ids = attachment.filter((f) => f.fieldNumber === 1),
          types = attachment.filter((f) => f.fieldNumber === 2);
        if (ids.length !== 1 || types.length !== 1 || !ids[0].bytes || !types[0].bytes) {
          result.complete = false;
          continue;
        }
        const utf8 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
        const id = utf8.decode(ids[0].bytes),
          type = utf8.decode(types[0].bytes);
        if (!id || !type) result.complete = false;
        result.objects.push({ id, type });
      }
    }
  } catch {
    // Ordinary reads still expose their conservative summary; writes need complete accounting.
    result.complete = false;
  }
  return result;
}

/** Options for a rich-text read. */
export interface RichNoteReadOptions {
  /**
   * Leave links with an unexpected scheme (tel:, sms:, ...) out of `links`
   * instead of refusing the whole note. Only for reads that never feed a
   * rewrite, such as reading native tables: a write needs the strict parse so
   * it cannot drop a link it did not understand.
   */
  skipUnsafeLinks?: boolean;
}

/** Decode the rich-text metadata stored for one Apple Notes record. */
export function parseRichNote(
  data: Uint8Array,
  nativeTags: string[] = [],
  options: RichNoteReadOptions = {}
): RichNote {
  const doc = decodeMessage(data);
  const wrapper = embeddedMessage(getField(doc, 2));
  const body = wrapper && embeddedMessage(getField(wrapper, 3));
  const text = body && stringValue(getField(body, 2));
  if (!body || text === undefined) throw new Error("Unsupported Notes document structure");
  const links: NoteLink[] = [];
  const nativeObjectIds: string[] = [];
  const objects: NonNullable<RichNote["objects"]> = [];
  const checklistItems: NonNullable<RichNote["checklistItems"]> = [];
  const styleRuns: NonNullable<RichNote["styleRuns"]> = [];
  let position = 0;
  let hasNativeObjects = false;
  let hasChecklist = false;
  const lossy = new Set<HtmlLossyFormatting>();
  for (const run of getFields(body, 5)) {
    const fields = embeddedMessage(run);
    if (!fields) throw new Error("Invalid Notes attribute run");
    const length = varintValue(getField(fields, 1));
    if (length === undefined || length < 0 || position + length > text.length)
      throw new Error("Invalid Notes run length");
    const paragraph = embeddedMessage(getField(fields, 2));
    // ParagraphStyle field 1 is the style type (absent means Body) and field 8
    // the block-quote level; attribute-run field 14 is the highlight colour.
    styleRuns.push({
      paragraphStyle: paragraph ? (varintValue(getField(paragraph, 1)) ?? 3) : 3,
      blockQuote: Boolean(paragraph && varintValue(getField(paragraph, 8))),
      highlight: Boolean(varintValue(getField(fields, 14))),
      start: position,
      length,
      signature: storedStyleSignature(run.value as Uint8Array),
      nativeSemantics: nativeRunSemantics(run.value as Uint8Array),
    });
    // Only runs that cover visible text matter: Notes leaves attributes on a
    // trailing newline that no rewrite could lose.
    if (/[^\s\ufffc]/u.test(text.slice(position, position + length))) {
      const baseline = varintValue(getField(fields, 8)) ?? 0;
      if (baseline > 0) lossy.add("superscript");
      if (baseline < 0) lossy.add("subscript");
      if (paragraph && (varintValue(getField(paragraph, 2)) ?? 0) !== 0) lossy.add("alignment");
      if (varintValue(getField(fields, 14))) lossy.add("highlight");
    }
    const url = stringValue(getField(fields, 9));
    if (url && !(options.skipUnsafeLinks && !safeUrl(url))) {
      if (!safeUrl(url)) throw new Error("Unsupported link scheme in note");
      const previous = links.at(-1);
      if (previous?.url === url && previous.start + previous.length === position) {
        previous.length += length;
        previous.text += text.slice(position, position + length);
      } else
        links.push({ start: position, length, text: text.slice(position, position + length), url });
    }
    hasNativeObjects ||= Boolean(getField(fields, 12));
    const attachment = embeddedMessage(getField(fields, 12));
    const attachmentId = attachment && stringValue(getField(attachment, 1));
    // Notes can reference a freshly added attachment from more than one run
    // (#197); report each native object once, at its first position.
    if (attachment && attachmentId && !nativeObjectIds.includes(attachmentId)) {
      nativeObjectIds.push(attachmentId);
      objects.push({
        id: attachmentId,
        type: stringValue(getField(attachment, 2)) || "unknown",
        start: position,
        length,
      });
    }
    hasChecklist ||= Boolean(paragraph && varintValue(getField(paragraph, 1)) === 103);
    if (paragraph && varintValue(getField(paragraph, 1)) === 103) {
      const checklist = embeddedMessage(getField(paragraph, 5));
      const rawId = checklist && getField(checklist, 1)?.value;
      const itemId = rawId instanceof Uint8Array ? Buffer.from(rawId).toString("hex") : "";
      // A 27.2-style run can start on the previous line's newline (#187).
      const start = checklistRunLineStart(text, position, length);
      if (itemId && !checklistItems.some((item) => item.id === itemId))
        checklistItems.push({
          id: itemId,
          start,
          text: text.slice(
            start,
            text.indexOf("\n", start) === -1 ? text.length : text.indexOf("\n", start)
          ),
          done: checklist ? varintValue(getField(checklist, 2)) === 1 : false,
        });
    }
    position += length;
  }
  if (position !== text.length) throw new Error("Incomplete Notes attribute runs");
  return {
    text,
    links,
    nativeTags: hasNativeObjects ? nativeTags : [],
    nativeObjectIds,
    hasNativeObjects,
    hasChecklist,
    revision: createHash("sha256").update(data).digest("hex"),
    objects,
    checklistItems,
    styleRuns,
    ...(lossy.size ? { htmlLossyFormatting: HTML_LOSSY_ORDER.filter((f) => lossy.has(f)) } : {}),
  };
}

/** Read rich metadata for one canonical CoreData note ID without modifying Notes. */
export function readRichNote(id: string, options: RichNoteReadOptions = {}): RichNote {
  const pk = /^x-coredata:\/\/[0-9a-f-]+\/ICNote\/p([0-9]+)$/i.exec(id)?.[1];
  if (!pk) throw new Error("Invalid exact note ID");
  // One read-only transaction, scoped to the requested note; no library dump.
  const sql = `BEGIN; SELECT hex(ZDATA) FROM ZICNOTEDATA WHERE ZNOTE=${pk}; SELECT json_group_object(ZIDENTIFIER,ZALTTEXT) FROM ZICCLOUDSYNCINGOBJECT WHERE ZNOTE1=${pk} AND ZTYPEUTI1='com.apple.notes.inlinetextattachment.hashtag'; SELECT json_group_array(json_object('id',ZIDENTIFIER,'pk',Z_PK,'type',COALESCE(ZTYPEUTI1,ZTYPEUTI),'mergeable',hex(COALESCE(ZMERGEABLEDATA1,ZMERGEABLEDATA)),'view',ZATTACHMENTVIEWTYPE,'altText',ZALTTEXT)) FROM ZICCLOUDSYNCINGOBJECT WHERE ZNOTE1=${pk} OR ZNOTE=${pk}; COMMIT;`;
  const rows = execFileSync("/usr/bin/sqlite3", ["-readonly", dbPath, sql], {
    encoding: "utf8",
    timeout: 5000,
    maxBuffer: 64 * 1024 * 1024,
    stdio: ["pipe", "pipe", "pipe"],
  })
    .trim()
    .split("\n");
  if (!rows[0] || !/^[0-9a-f]+$/i.test(rows[0])) throw new Error("No Notes document data");
  const tags: unknown = JSON.parse(rows[1] || "{}");
  if (
    !tags ||
    Array.isArray(tags) ||
    typeof tags !== "object" ||
    Object.values(tags).some((tag) => typeof tag !== "string")
  )
    throw new Error("Invalid native tags");
  const rich = parseRichNote(
    gunzipSync(Buffer.from(rows[0], "hex"), { maxOutputLength: 32 * 1024 * 1024 }),
    [],
    options
  );
  const tagMap = tags as Record<string, string>;
  const objectData: unknown = JSON.parse(rows[2] || "[]");
  if (
    !Array.isArray(objectData) ||
    objectData.some(
      (row) =>
        !row ||
        typeof row.id !== "string" ||
        !Number.isInteger(row.pk) ||
        typeof row.mergeable !== "string" ||
        !/^[0-9a-f]*$/i.test(row.mergeable) ||
        (row.altText !== undefined && row.altText !== null && typeof row.altText !== "string")
    )
  )
    throw new Error("Invalid native object metadata");
  // One object id can match more than one row while Notes settles a new
  // attachment (#197); keep one row per id so it is not reported twice.
  rich.objectData = uniqueById(
    objectData
      .filter((row) => rich.nativeObjectIds.includes(row.id))
      .sort((a, b) => a.id.localeCompare(b.id))
  );
  const selectedRows = new Map(rich.objectData.map((row) => [row.id, row]));
  rich.nativeObjectDataComplete = objectData.every((candidate) => {
    const row = selectedRows.get(candidate.id);
    return (
      !row ||
      ["pk", "type", "mergeable", "view", "altText"].every(
        (key) => candidate[key] === row[key as keyof typeof row]
      )
    );
  });
  rich.revision = createHash("sha256")
    .update(rich.revision)
    .update(JSON.stringify(rich.objectData))
    .update(JSON.stringify(rich.nativeObjectDataComplete))
    .digest("hex");
  rich.nativeTagObjectIds = Object.create(null) as Record<string, string[]>;
  for (const id of rich.nativeObjectIds)
    if (tagMap[id]) {
      const tag = tagMap[id].replace(/^#/, "");
      (rich.nativeTagObjectIds[tag] ||= []).push(id);
    }
  rich.nativeTags = [
    ...new Set(
      rich.nativeObjectIds.flatMap((id) => (tagMap[id] ? [tagMap[id].replace(/^#/, "")] : []))
    ),
  ];
  return rich;
}

/** amp/lt/gt/quot/nbsp: the references Notes' AppleScript HTML writes without a semicolon. */
const LEGACY_NAMED: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  nbsp: " ",
};

function decodeEntity(value: string): string {
  if (!value.startsWith("&") || value === "&") return value;
  const name = value.slice(1).replace(/;$/, "");
  if (name.startsWith("#")) {
    const cp =
      name[1]?.toLowerCase() === "x"
        ? Number.parseInt(name.slice(2), 16)
        : Number.parseInt(name.slice(1), 10);
    if (!Number.isInteger(cp) || cp < 0 || cp > 0x10ffff) throw new Error("Invalid HTML entity");
    return String.fromCodePoint(cp);
  }
  const legacy = name.toLowerCase();
  if (Object.hasOwn(LEGACY_NAMED, legacy)) return LEGACY_NAMED[legacy];
  // Any other HTML 4 name (`&mdash;`, `&rarr;`) is decoded the way Notes'
  // HTML importer decodes it, so an appended link label written with one is
  // compared as the character Notes stores (#283).
  const named = value.endsWith(";") ? namedReferenceText(name) : undefined;
  if (named === undefined) throw new Error("Unsupported HTML entity");
  return named;
}

interface Character {
  value: string;
  start: number;
  end: number;
  token: number;
}
function visibleCharacters(html: string): Character[] {
  const chars: Character[] = [];
  let token = 0;
  for (const part of html.matchAll(/<[^>]*>|[^<]+/g)) {
    token++;
    if (part[0].startsWith("<")) continue;
    // amp/lt/gt/quot/nbsp are HTML5 "legacy" named references: browsers decode
    // them with or without a trailing semicolon, in text content, regardless
    // of what follows. The "don't decode before an alphanumeric/=" rule is a
    // parser rule for *attribute values* only (guards `?x&amp=1`-style query
    // strings) and doesn't apply here. Apple Notes emits `&quot` with no
    // semicolon, immediately followed by a letter, in AppleScript HTML — the
    // old code declined to decode that case, desyncing this text stream from
    // the rich-text one and blocking every full-body edit (#166). apos is not
    // a legacy reference and always requires the semicolon. Other names need
    // the semicolon too; one outside the HTML 4 set stays literal text, one
    // visible character per source character, as before (#283).
    for (const item of part[0].matchAll(
      /&(?:#[0-9]+;?|#x[0-9a-f]+;?|(?:amp|lt|gt|quot|nbsp);?)|&(?<name>[a-z][a-z0-9]*);|[\s\S]/gi
    )) {
      const start = part.index! + item.index!;
      const name = item.groups?.name;
      const pieces =
        name !== undefined && namedReferenceText(name) === undefined
          ? [...item[0]].map((value, i) => ({ value, start: start + i, end: start + i + 1 }))
          : [{ value: decodeEntity(item[0]), start, end: start + item[0].length }];
      for (const piece of pieces)
        for (let i = 0; i < piece.value.length; i++) {
          if (/\s/u.test(piece.value[i])) continue;
          chars.push({ value: piece.value[i], start: piece.start, end: piece.end, token });
        }
    }
  }
  return chars;
}

/**
 * Notes can export a quote followed by a literal semicolon as a single
 * &quot; sequence. Use the stored text to resolve that ambiguity, and leave
 * any other mismatch for the caller to reject.
 */
function reconcileQuoteSemicolons(html: string, chars: Character[], expected: string): string {
  const parts: string[] = [];
  let htmlOffset = 0;
  let textOffset = 0;
  for (let index = 0; index < chars.length; index++) {
    const { value, start, end } = chars[index];
    if (value !== expected[textOffset++]) return html;
    if (value !== '"' || expected[textOffset] !== ";" || !/^&quot;$/i.test(html.slice(start, end)))
      continue;

    // The HTML tokenizer consumed at most one literal semicolon here.
    let count = 0;
    while (chars[index + 1 + count]?.value === ";") count++;
    if (expected[textOffset + count] !== ";") continue;
    parts.push(html.slice(htmlOffset, start), '";');
    htmlOffset = end;
    textOffset++;
  }
  if (!parts.length || textOffset !== expected.length) return html;
  parts.push(html.slice(htmlOffset));
  return parts.join("");
}

/** Reinsert URLs at their exact text positions, never by a global label match. */
export function restoreNoteLinks(html: string, rich: RichNote): string {
  // AppleScript sometimes preserves some anchors; remove wrappers first to
  // avoid nested links. The database remains the source of their destinations.
  let base = html.replace(/<\/?a\b[^>]*>/gi, "");
  let chars = visibleCharacters(base);
  const expected = normalized(rich.text);
  if (chars.map((c) => c.value).join("") !== expected) {
    base = reconcileQuoteSemicolons(base, chars, expected);
    // Re-tokenize so the quote and semicolon have separate source positions.
    chars = visibleCharacters(base);
  }
  if (chars.map((c) => c.value).join("") !== expected)
    throw new Error("Notes HTML and rich text do not match; retry after sync");
  const positions: number[] = [];
  for (let i = 0; i < rich.text.length; i++)
    if (!/[\s\ufffc]/u.test(rich.text[i])) positions.push(i);
  const inserts: Array<{ start: number; end: number; url: string }> = [];
  for (const link of rich.links) {
    if (!safeUrl(link.url)) throw new Error("Unsupported link scheme in note");
    let span: { start: number; end: number; url: string; token: number } | undefined;
    for (let i = 0; i < chars.length; i++) {
      if (positions[i] < link.start || positions[i] >= link.start + link.length) continue;
      const c = chars[i];
      if (span?.token === c.token) span.end = c.end;
      else {
        if (span) inserts.push(span);
        span = { start: c.start, end: c.end, token: c.token, url: link.url };
      }
    }
    if (span) inserts.push(span);
  }
  let result = base;
  for (const span of inserts.sort((a, b) => b.start - a.start))
    result =
      result.slice(0, span.start) +
      `<a href="${escapeAttribute(span.url)}">` +
      result.slice(span.start, span.end) +
      "</a>" +
      result.slice(span.end);
  return result;
}

/** Combine AppleScript HTML with database metadata and restore verifiable links. */
export function enrichNoteRead(id: string, rawBody: string): RichRead {
  let metadata: RichNote | undefined;
  try {
    const rich = readRichNote(id);
    metadata = rich;
    const content = restoreNoteLinks(rawBody, rich);
    const complete = !rich.hasNativeObjects && !rich.hasChecklist;
    const lossy = rich.htmlLossyFormatting ?? [];
    // `complete` keeps its meaning (no native objects or checklists), so the
    // background paths that never rewrite the body are unaffected; only the
    // full-body rewrite is refused when it would drop formatting (#189).
    const writable = complete && lossy.length === 0;
    const warnings: string[] = [];
    if (!complete)
      warnings.push(
        "Native tags, inline objects or checklists are present. Their state is not writable through AppleScript; full-body edits are blocked to preserve them."
      );
    if (lossy.length)
      warnings.push(
        `This note uses formatting that Notes' AppleScript HTML does not carry (${lossy.join(", ")}); a full-body edit would silently drop it, so full-body edits are blocked. Edit it in Notes.app, or use append-to-note with scopeText, which appends natively and verifies existing formatting.`
      );
    return {
      content,
      links: rich.links,
      nativeTags: rich.nativeTags,
      complete,
      writable,
      revision: rich.revision,
      ...(warnings.length ? { warning: warnings.join(" ") } : {}),
    };
  } catch (err) {
    // Keep the generic guidance (still the right first move for most readers)
    // but append the real exception instead of discarding it — a mismatch
    // here can be a genuine bug (#166) that Full Disk Access / sync retries
    // will never fix, and the swallowed message was the only diagnostic.
    const detail = err instanceof Error ? err.message : String(err);
    return {
      content: rawBody,
      links: metadata?.links ?? [],
      nativeTags: metadata?.nativeTags ?? [],
      complete: false,
      writable: false,
      revision: metadata?.revision ?? "unavailable",
      warning:
        "Rich Notes metadata could not be read or matched. Links/native tags may be missing from this view. Full-body edits are blocked; check Full Disk Access and retry after sync. " +
        `(${detail})`,
    };
  }
}

/** Revision includes URLs and native attributes, even if the HTML stays equal. */
export function richContentHash(rawBody: string, rich: RichRead): string {
  return `sha256:${createHash("sha256").update(rawBody).update("\0").update(rich.revision).digest("hex")}`;
}

/** Extract visible link labels and safe destinations from an HTML fragment. */
export function htmlLinks(html: string): Array<{ text: string; url: string }> {
  const links: Array<{ text: string; url: string }> = [];
  for (const match of html.matchAll(
    /<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>([\s\S]*?)<\/a>/gi
  )) {
    const url = (match[1] ?? match[2]).replace(/&(?:#[0-9]+|#x[0-9a-f]+|[a-z]+);/gi, decodeEntity);
    if (!safeUrl(url)) throw new Error("Unsupported link scheme");
    links.push({
      text: visibleCharacters(match[3])
        .map((c) => c.value)
        .join(""),
      url,
    });
  }
  return links;
}
// Notes rewrites a bare http(s) origin with no path/query/fragment to add a
// trailing slash on save (`https://example.com` -> `https://example.com/`).
// Comparing the pre-write request URL against the post-write readback URL
// verbatim then reports a successful write as unverified (#172); treat the
// two spellings of a bare origin as the same destination.
const BARE_HTTP_ORIGIN = /^https?:\/\/[^/?#]+$/i;
const normalizedUrl = (url: string) => (BARE_HTTP_ORIGIN.test(url) ? `${url}/` : url);

/** Produce a stable signature that preserves duplicate labels and destinations. */
export function linkSignature(links: Array<{ text: string; url: string }>): string {
  return JSON.stringify(
    links.flatMap((link) =>
      normalized(link.text)
        .split("")
        .map((char) => [char, normalizedUrl(link.url)])
    )
  );
}

/** Reject a write that unexpectedly loses or changes existing links. */
export function assertLinkedWrite(
  rich: RichRead,
  content: string,
  format: string,
  allowLinkChanges = false
): void {
  if (!rich.writable) throw new Error(rich.warning || "Rich note cannot be safely rewritten");
  if (rich.links.length && format !== "html" && !allowLinkChanges)
    throw new Error(
      "This note has links. Use format=html and preserve the linked HTML returned by get-note-content."
    );
  const next = format === "html" ? htmlLinks(content) : [];
  if (allowLinkChanges) return;
  // Require each old link occurrence to survive. Explicit link removal can be
  // added as a separate operation; a generic text edit must not erase links.
  const needed = new Map<string, number>();
  for (const link of rich.links) {
    const key = linkSignature([link]);
    needed.set(key, (needed.get(key) || 0) + 1);
  }
  const incoming = linkSignature(next);
  for (const [key, count] of needed) {
    const sequence = key.slice(1, -1);
    if (incoming.split(sequence).length - 1 < count)
      throw new Error(
        "Update would remove or change an existing link. Preserve its label and URL from get-note-content."
      );
  }
}
