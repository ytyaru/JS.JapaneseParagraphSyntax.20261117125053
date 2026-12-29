export class Ken8 {
    #o;
    constructor(segmenter) {
        this.#o = {}
        this.#o.S = segmenter instanceof Intl.Segmenter ? segmenter : new Intl.Segmenter('ja',{granularity:'grapheme'});
        // 末尾の改行と半角空白を誤削除しないこと！
        this.#o.T = `ぁあぃいぅうぇえぉおかがきぎくぐけげこごさざしじすずせぜそぞただちぢっつづてでとどなにぬねのはばぱひびぴふぶぷへべぺほぼぽまみむめもゃやゅゆょよらりるれろゎわをんゔァアィイゥウェエォオカガキギクグケゲコゴサザシジスズセゼソゾタダチヂッツヅテデトドナニヌネノハバパヒビピフブプヘベペホボポマミムメモャヤュユョヨラリルレロヮワヲンヴヵヶ〜ー・、。？！…―「」（）　0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz/+,.?!*-'"() 
`;
        this.#o.A = [...this.#o.S.segment(this.#o.T)].map(({segment})=>segment);
        //if (this.#o.A.length!==256) {throw new RangeError(`charset length. expected:256, actual:${this.#o.A.length}.`);}
        if (256!==new Set(this.#o.A).size) {throw new RangeError(`charset length. expected:256, actual:${this.#o.A.length}.`);}
        this.#o.M = {U:null,K:null};
    }
//    get #U() {return (this.#o.M.U ??= new Map([...this.#o.S.segment(this.#o.U).map((c,i)=>[c,i])]))}
//    get #K() {return (this.#o.M.K ??= new Map([...this.#o.S.segment(this.#o.U).map((c,i)=>[i,c])]))}
    get #U() {return (this.#o.M.U ??= new Map(this.#o.A.map((c,i)=>[c,i])))}
    get #K() {return (this.#o.M.K ??= new Map(this.#o.A.map((c,i)=>[i,c])))}
    *iterKen8(utf8) {
        if ('string'!==typeof utf8) {throw new TypeError(`utf8`)}
        for (let {segment} of this.#o.S.segment(utf8)) {
//            if (!this.#U.has(ch)) {throw new TypeError(`Unsupport charactter. ${ch}`)}
//            yield this.#U.get(ch);
            const code = this.#U.get(segment);
            if (undefined===code) {throw new TypeError(`Unsupported character: '${segment}'`)}
            yield code;
        }
    }
    *iterUtf8(ken8) {
        if (!(ken8 instanceof Uint8Array)) {throw new TypeError(`ken8 is not Uint8Array`)}
        for (let byte of ken8) {
            yield this.#K.get(byte);
        }
    }
    toKen8(utf8) {return new Uint8Array([...this.iterKen8(utf8)])}
    toUtf8(ken8) {return [...this.iterUtf8(ken8)].join('')}
}
