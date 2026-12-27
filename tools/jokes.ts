// Puts every line in the planes' histories into a spreadsheet, to read them all at once or add some, and puts them back.
// Usage: npm run jokes             makes jokes.xlsx from src/content/jokes.ts
//        npm run jokes -- save     puts jokes.xlsx back into src/content/jokes.ts
//        npm run jokes -- redo     makes it again, even if it has changes that haven't been saved
// To add a line, add a row with the event's code. To remove one, delete its row. The columns can be in any order.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { ENOUGH, type Event, JOKES } from '../src/content/jokes.ts';

const FILE = 'jokes.xlsx',
  CODE = 'src/content/jokes.ts',
  HEAD = ['Code', 'When it comes up', 'How often', 'Can use', 'Line'],
  WIDE = [20, 40, 17, 18, 110];

// An .xlsx file is a zip of XML files. This is as much of both as one table needs.
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const plain = (t: string) =>
  t
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, '’')
    .replace(/&amp;/g, '&');
function zip(files: Record<string, string>): Buffer {
  const parts: Buffer[] = [],
    list: Buffer[] = [];
  let at = 0;
  for (const [name, text] of Object.entries(files)) {
    const data = Buffer.from(text),
      packed = zlib.deflateRawSync(data),
      n = Buffer.from(name),
      h = Buffer.alloc(26);
    h.writeUInt16LE(20, 0);
    h.writeUInt16LE(0x0800, 2);
    h.writeUInt16LE(8, 4);
    h.writeUInt16LE(0x21, 8); // 1 January 1980, so the same lines always make the same file
    h.writeUInt32LE(zlib.crc32(data), 10);
    h.writeUInt32LE(packed.length, 14);
    h.writeUInt32LE(data.length, 18);
    h.writeUInt16LE(n.length, 22);
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE(at, 10);
    list.push(Buffer.from('PK\x01\x02\x14\x00', 'latin1'), h, tail, n);
    const local = Buffer.concat([Buffer.from('PK\x03\x04', 'latin1'), h, n, packed]);
    parts.push(local);
    at += local.length;
  }
  const dir = Buffer.concat(list),
    end = Buffer.alloc(22),
    count = Object.keys(files).length;
  end.write('PK\x05\x06', 0, 'latin1');
  end.writeUInt16LE(count, 8);
  end.writeUInt16LE(count, 10);
  end.writeUInt32LE(dir.length, 12);
  end.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, dir, end]);
}
function unzip(b: Buffer): Record<string, string> {
  const files: Record<string, string> = {},
    end = b.lastIndexOf(Buffer.from('PK\x05\x06', 'latin1'));
  if (end < 0) throw new Error(`${FILE} isn’t a spreadsheet`);
  let p = b.readUInt32LE(end + 16);
  for (let i = b.readUInt16LE(end + 10); i > 0; i--) {
    const how = b.readUInt16LE(p + 10),
      size = b.readUInt32LE(p + 20),
      name = b.toString('utf8', p + 46, p + 46 + b.readUInt16LE(p + 28)),
      from = b.readUInt32LE(p + 42),
      data = from + 30 + b.readUInt16LE(from + 26) + b.readUInt16LE(from + 28),
      raw = b.subarray(data, data + size);
    files[name] = (how ? zlib.inflateRawSync(raw) : raw).toString('utf8');
    p += 46 + b.readUInt16LE(p + 28) + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32);
  }
  return files;
}
const letter = (i: number) => String.fromCharCode(65 + i);
/** One row for each line. Every other event is shaded. */
export function write(): Buffer {
  const rows = Object.entries(JOKES).flatMap(([code, e], i) =>
    e.lines.map((l) => ({ shade: i % 2, cells: [code, e.when, e.often, (e.uses ?? []).map((u) => `{${u}}`).join(' '), l] })),
  );
  const cell = (t: string, c: number, r: number, style: number) =>
    `<c r="${letter(c)}${r}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${esc(t)}</t></is></c>`;
  const row = (cells: string[], r: number, style: (c: number) => number) =>
    `<row r="${r}">${cells.map((t, c) => cell(t, c, r, style(c))).join('')}</row>`;
  const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',
    main = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main',
    rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
    pack = 'http://schemas.openxmlformats.org/package/2006',
    kind = 'application/vnd.openxmlformats-officedocument.spreadsheetml',
    fill = (rgb: string) => `<fill><patternFill patternType="solid"><fgColor rgb="FF${rgb}"/></patternFill></fill>`,
    xf = (font: number, f: number) =>
      `<xf numFmtId="0" fontId="${font}" fillId="${f}" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>`;
  return zip({
    '[Content_Types].xml': `${xml}<Types xmlns="${pack}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${kind}.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${kind}.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${kind}.styles+xml"/></Types>`,
    '_rels/.rels': `${xml}<Relationships xmlns="${pack}/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${xml}<workbook xmlns="${main}" xmlns:r="${rel}"><sheets><sheet name="Jokes" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${xml}<Relationships xmlns="${pack}/relationships"><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${rel}/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': `${xml}<styleSheet xmlns="${main}"><fonts count="4"><font><sz val="12"/><name val="Calibri"/></font><font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><sz val="10"/><color rgb="FF666666"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fill('2F3E8F')}${fill('FFFFFF')}${fill('EEF1FB')}</fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="8"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>${xf(1, 2)}${[3, 4].map((f) => xf(0, f) + xf(2, f) + xf(3, f)).join('')}</cellXfs></styleSheet>`,
    'xl/worksheets/sheet1.xml': `${xml}<worksheet xmlns="${main}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${WIDE.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${row(HEAD, 1, () => 1)}${rows.map((x, i) => row(x.cells, i + 2, (c) => 2 + 3 * x.shade + (c === 4 ? 0 : c === 1 ? 2 : 1))).join('')}</sheetData><autoFilter ref="A1:${letter(HEAD.length - 1)}${rows.length + 1}"/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`,
  });
}
/** The table in a spreadsheet, whichever program saved it. */
function table(file: Buffer): string[][] {
  const files = unzip(file),
    text = (x: string) =>
      [...x.replace(/<rPh[\s\S]*?<\/rPh>/g, '').matchAll(/<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g)]
        .map((m) => plain(m[1]!))
        .join(''),
    shared = [...(files['xl/sharedStrings.xml'] ?? '').matchAll(/<(?:\w+:)?si>([\s\S]*?)<\/(?:\w+:)?si>/g)].map((m) => text(m[1]!)),
    sheet = Object.keys(files)
      .filter((f) => /^xl\/worksheets\/[^/]+\.xml$/.test(f))
      .sort()[0]!;
  return [...files[sheet]!.matchAll(/<(?:\w+:)?row[^>]*?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?row>)/g)].map((m) => {
    const cells: string[] = [];
    for (const [, a, body = ''] of (m[1] ?? '').matchAll(/<(?:\w+:)?c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g)) {
      const col = [.../r="([A-Z]+)/.exec(a!)![1]!].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1,
        v = /<(?:\w+:)?v>([\s\S]*?)<\//.exec(body)?.[1] ?? '';
      cells[col] = /t="s"/.test(a!) ? (shared[Number(v)] ?? '') : /t="inlineStr"/.test(a!) ? text(body) : plain(v);
    }
    return Array.from(cells, (c) => c ?? '');
  });
}
/** Straight quotes become curly ones, as everywhere else in the game. */
const curl = (t: string) =>
  t
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/(^|[\s(—])"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/'/g, '’');
/** What the spreadsheet says, checked. Throws a list of everything that's wrong, so that it can all be put right at once. */
export function read(file: Buffer): Record<string, string[]> {
  const [head = [], ...rows] = table(file),
    [code, line] = ['Code', 'Line'].map((h) => head.findIndex((x) => x.trim() === h)) as [number, number],
    wrong: string[] = [],
    out: Record<string, string[]> = Object.fromEntries(Object.keys(JOKES).map((k) => [k, []]));
  if (code < 0 || line < 0) throw new Error('The first row has to have “Code” and “Line” in it');
  rows.forEach((r, i) => {
    const k = (r[code] ?? '').trim(),
      l = curl(r[line] ?? ''),
      at = `Row ${i + 2}`;
    if (!k && !l) return;
    if (!l) return void wrong.push(`${at} has a code, “${k}”, and no line. Delete the row, or write one`);
    if (!out[k]) return void wrong.push(`${at}: there’s no event called “${k}”`);
    if (out[k].includes(l)) return void wrong.push(`${at} is the same as an earlier line for “${k}”`);
    for (const [, w] of l.matchAll(/\{(.*?)\}/g))
      if (!JOKES[k]!.uses?.includes(w!))
        wrong.push(
          `${at}: “${k}” can’t use {${w}}. ${JOKES[k]!.uses ? `It can use ${JOKES[k]!.uses.map((u) => `{${u}}`).join(', ')}` : 'It has nothing to fill in'}`,
        );
    out[k].push(l);
  });
  for (const [k, e] of Object.entries(JOKES))
    if (out[k]!.length < ENOUGH[e.often])
      wrong.push(`“${k}” comes up in ${e.often}, so it needs ${ENOUGH[e.often]} lines, and has ${out[k]!.length}`);
  if (wrong.length) throw new Error(wrong.join('\n'));
  return out;
}
/** Changes the lines in jokes.ts, and nothing else in it. */
async function save(lines: Record<string, string[]>): Promise<void> {
  const { format, resolveConfig } = await import('prettier'),
    old = fs.readFileSync(CODE, 'utf8'),
    start = old.indexOf('export const JOKES'),
    q = (t: string) => `'${t.replace(/\\/g, '\\\\').replace(/'/g, '\\u0027')}'`,
    entry = ([k, e]: [string, Event]) =>
      `${q(k)}: { when: ${q(e.when)}, often: ${q(e.often)}, ${e.uses ? `uses: [${e.uses.map(q).join(', ')}], ` : ''}lines: [\n${lines[k]!.map((l) => `${q(l)},\n`).join('')}] },`;
  const code = `${old.slice(0, start)}export const JOKES: Record<string, Event> = {\n${Object.entries(JOKES).map(entry).join('\n')}\n};\n`;
  fs.writeFileSync(CODE, await format(code, { ...(await resolveConfig(CODE)), filepath: CODE }));
}
if (import.meta.main ?? process.argv[1]?.endsWith('jokes.ts')) {
  const now = Object.fromEntries(Object.entries(JOKES).map(([k, e]) => [k, e.lines])),
    total = (x: Record<string, string[]>) => Object.values(x).reduce((n, l) => n + l.length, 0),
    what = process.argv[2];
  try {
    if (what === 'save') {
      const next = read(fs.readFileSync(FILE)),
        added = Object.entries(next).flatMap(([k, l]) => l.filter((x) => !now[k]!.includes(x)).map((x) => `  + ${k}: ${x}`)),
        gone = Object.entries(now).flatMap(([k, l]) => l.filter((x) => !next[k]!.includes(x)).map((x) => `  − ${k}: ${x}`));
      await save(next);
      console.log([...added, ...gone, `${added.length} new, ${gone.length} gone. ${total(next)} lines are in ${CODE}.`].join('\n'));
    } else {
      if (what !== 'redo' && fs.existsSync(FILE)) {
        let same = false;
        try {
          same = JSON.stringify(read(fs.readFileSync(FILE))) === JSON.stringify(now);
        } catch {}
        if (!same)
          throw new Error(
            `${FILE} doesn’t match the game. To keep what’s in it: npm run jokes -- save. To throw it away: npm run jokes -- redo`,
          );
      }
      fs.writeFileSync(FILE, write());
      console.log(`${total(now)} lines for ${Object.keys(JOKES).length} events are in ${FILE}.`);
    }
  } catch (e) {
    console.error((e as Error).message);
    process.exitCode = 1;
  }
}
