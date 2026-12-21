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
      // 見出し１〜６（先頭メタ文字直後の全角スペース1文字を除去し前後をトリム）
      .replace(/^(＃{1,6})([^\n]*)$/gm, (_, hashes, body) => {
        const level = hashes.length;
        const text = body.replace(/^ /, '').trim();
        return `<h${level}>${text}</h${level}>`;
      })
      // 段落（見出し以外の連続テキストを <p>...</p> 化し、内部の単一改行を <br> に。段落間改行があれば末尾に。）
//      .replace(/(?!<h[1-6]>)([\s\S]*?)(\n{2,}|$)/g, (_, block, lines) => {
      .replace(/^(?!<h[1-6]>|<br>)([\s\S]+?)(\n{2,}|$)/gm, (_, block, lines) => {
        const inner = block.trim().replace(/\n/g, '<br>');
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
