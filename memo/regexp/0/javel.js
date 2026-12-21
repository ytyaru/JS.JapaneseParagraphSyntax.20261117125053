const KANJI_WITH_IVS = '((?:[\\p{Script=Han}々仝〆〇ヶヵ〻][\\uFE00-\\uFE0F\\u{E0100}-\\u{E01EF}]?)+)';
class Javel {
  static #defaultOptions = Object.freeze({
    pbr: true,
  });
  static get defaultOptions() {
    return this.#defaultOptions;
  }
  #o;

  constructor(opt = {}) {
    this.#o = Object.freeze({ ...Javel.defaultOptions, ...opt });
    if ('boolean' !== typeof this.#o?.pbr) {
      throw new Error('pbr');
    }
  }
  get () {return this.#o}

  parse(s) {
    if ('string' !== typeof s) {
      throw new Error('s');
    }

    return s
      // 段落間改行（連続改行3個以上 -> n - 2 個の <br> と段落区切り \n\n）
//      .replace(/\n{3,}/g, (m) =>
//        this.#o.pbr ? `${'<br>'.repeat(m.length - 2)}` : ''
//      )
      // 見出し１〜６（先頭メタ文字直後の全角スペース1文字を除去し前後をトリム）
      .replace(/^(＃{1,6})([^\n]*)$/gm, (_, hashes, body) => {
        const level = hashes.length;
        const text = body.replace(/^ /, '').trim();
        return `<h${level}>${text}</h${level}>`;
      })
      // 段落（見出し以外の連続テキストを <p>...</p> 化し、内部の単一改行を <br> に）
//      .replace(/(?:^|\n\n)(?!<h[1-6]>)([\s\S]*?)(?=\n\n|$)/g, (_, block) => {
//      .replace(/(?:^|\n{2,})(?!<h[1-6]>)([\s\S]*?)(?=\n{2,}|$)/g, (_, block) => {
//      .replace(/(?:^|\n{2,})(?!<h[1-6]>)([\s\S]*?)(?=\n{2,}|$)/g, (_, block) => {
//      .replace(/(?:^|\n{2,})(?!<h[1-6]>)([\s\S]*?)(\n{2,}|$)/g, (_, block, lines) => {
      .replace(/(?!<h[1-6]>)([\s\S]*?)(\n{2,}|$)/g, (_, block, lines) => {
//        const inner = block.replace(/\n/g, '<br>\n');
        const inner = block.trim().replace(/\n/g, '<br>');
        //const lastLns = block.reduce((s,i)=>'\n'===block[block.length-(i+1) ? i+1 : i],0)
//        const lastLns = [...block].reduceRight((s,i)=>'\n'===block[i ? s+1 : s],0)
//        const pbr = this.#o.pbr && 2 < lastLns ? '<br>'.repeat(lastLns - 2) : '';
        const pbr = this.#o.pbr && 2 < lines.length ? '<br>'.repeat(lines.length - 2) : '';
        return `<p>${inner}</p>${pbr}`;
      })
      .trim()
      // 傍点
      .replace(/««([^\n«»｜]+?)»»/gu, '<em>$1</em>')
      // ルビ非漢
      .replace(/«([^\n«»｜]+?)｜([^\n«»｜]+?)»/gu, '<ruby>$1<rt>$2</rt></ruby>')
      // ルビ全漢
      .replace(
        new RegExp(`«${KANJI_WITH_IVS}([^\\n«»｜]+?)»`, 'gu'),
        '<ruby>$1<rt>$2</rt></ruby>'
      );
  }
}
