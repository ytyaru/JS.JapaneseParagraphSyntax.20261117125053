class Utf8Ken8 {
    constructor(segmenter) {
        this._ = {}
        this._.S = segmenter instanceof Intl.Segmenter ? segmenter : new Intl.Segmenter('ja',{granularity:'grapheme'});
        this._.M = ;
    }
    static convert(utf8, segmenter) {
        const S = segmenter instanceof Intl.Segmenter ? segmenter : new Intl.Segmenter('ja',{granularity:'grapheme'});
        const ken8 = new Uint8Array();
    }
}
