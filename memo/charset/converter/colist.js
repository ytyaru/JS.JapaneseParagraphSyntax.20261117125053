export class Tsv {// 先頭行の冒頭が#ならヘッダ行（列名）。#が無いなら全データ行。
    static #D = '\t';
    static #DEF_OPT= Object.freeze({hasHeader:true, isWindows:/Windows/i.test(navigator.userAgent)});
    #o; #d;
    constructor(o) {
        this.#o = {...Tsv.#DEF_OPT, ...o};
        this.#d = {cols:null, rows:null, hasColumn:null};
    }
    load(tsv) {
        if ('string'!==typeof tsv) {throw new TypeError(`tsv is not string.`)}
        const lines = this.#getLines(tsv);
        if (1===lines.length && 0===lines[0]) {throw new TypeError(`tsv is empty.`)}
        this.#d.hasColumn = '#'===lines[0][0];
        this.#getColumn(lines);
        this.#getRow(lines);
        return this;
    }
    #getLines(tsv) {return tsv.trim().split(/\r?\n/)}
    get hasColumn() {return this.#d.hasColumn}
    #getColumn(lines) {this.#d.cols = Object.freeze(this.hasColumn ? lines[0].slice(1).split(Tsv.#D) : []);}
    #getRow(lines) {this.#d.rows = Object.freeze(lines.slice(this.hasColumn ? 1 : 0).map(l=>Object.freeze(l.split(Tsv.#D))));}
    get columns() {return this.#d.cols}
    get rows() {return this.#d.rows}
    getAllRowsOf(colIdx) {
        colIdx = this.#getColIdx(colIdx);
        return Object.freeze(this.#d.rows.map(r=>r[colIdx]));
    }
    #getColIdx(colIdx) {
        if (Number.isSafeInteger(colIdx)) {
            if (colIdx < 0 || this.#d.cols.length <= colIdx) {throw new RangeError(`colIdx is over. expected: 0〜${this.#d.cols.length}, actual:${colIdx}`)}
            return colIdx;
        }
        else if ('string'===typeof colIdx) {
            const idx = this.#d.cols.findIndex(x=>x===colIdx);
            if (-1===idx) {throw new TypeError(`colIdx. expected: ${this.#d.cols}, actual: ${colIdx}`)}
            return idx;
        }
        else {throw new TypeError(`colIdx.`)}
    }
}
/*
`ぁあぃいぅうぇえぉおかがきぎくぐけげこごさざしじすずせぜそぞただちぢっつづてでとどなにぬねのはばぱひびぴふぶぷへべぺほぼぽまみむめもゃやゅゆょよらりるれろゎわをんゔァアィイゥウェエォオカガキギクグケゲコゴサザシジスズセゼソゾタダチヂッツヅテデトドナニヌネノハバパヒビピフブプヘベペホボポマミムメモャヤュユョヨラリルレロヮワヲンヴヵヶ〜ー・、。？！…―「」（）　0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz/+,.?!*-'"() \n`.includes('　')

`ぁあぃいぅうぇえぉおかがきぎくぐけげこごさざしじすずせぜそぞただちぢっつづてでとどなにぬねのはばぱひびぴふぶぷへべぺほぼぽまみむめもゃやゅゆょよらりるれろゎわをんゔァアィイゥウェエォオカガキギクグケゲコゴサザシジスズセゼソゾタダチヂッツヅテデトドナニヌネノハバパヒビピフブプヘベペホボポマミムメモャヤュユョヨラリルレロヮワヲンヴヵヶ〜ー・、。？！…―「」（）　0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz/+,.?!*-'"() \n`.includes('\n')
*/

