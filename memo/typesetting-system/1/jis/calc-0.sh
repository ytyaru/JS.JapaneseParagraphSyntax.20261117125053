cd "$(dirname -- "${BASH_SOURCE[0]}")"
bun -e '
const text = await Bun.file("jisx0213-2004-std.txt").text();
const c = { nonKanji: 0, jis1: 0, jis2: 0, jis3: 0, jis4: 0 };

for (const line of text.split(/\r?\n/)) {
  if (!line || line.startsWith("#")) continue;
  const [jis, uni, comment, note = ""] = line.split("\t");
  if (!uni?.startsWith("U+")) continue;

  const [planeStr, glHex] = jis.split("-");
  const plane = Number(planeStr);
  const gl = parseInt(glHex, 16);
  const ku = ((gl >> 8) & 0xFF) - 0x20;
  const is0213Added = note.includes("[2000]") || note.includes("[2004]");

  // 1面(plane === 3)の1〜13区は非漢字領域（「仝」もここに含まれる）
  if (plane === 3 && ku <= 13) {
    c.nonKanji++;
  } else if (plane === 4) {
    c.jis4++;
  } else if (!is0213Added && ku >= 16 && ku <= 47) {
    c.jis1++;
  } else if (!is0213Added && ku >= 48 && ku <= 84) {
    c.jis2++;
  } else {
    c.jis3++;
  }
'onsole.log("Total:", Object.values(c).reduce((a, b) => a + b, 0));
