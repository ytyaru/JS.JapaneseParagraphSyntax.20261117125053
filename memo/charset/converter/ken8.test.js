import { describe, test, expect, beforeAll, afterAll, mock } from "bun:test";
import {Ken8} from './ken8.js';
describe('Ken8', () => {
    const k = new Ken8();
    describe('constructor', () => {

    });
    describe('getIdxOfChar', () => {
        test(`0xFF:'ぁ'`, ()=>expect(k.getIdxOfChar('ぁ')).toBe(0x00));
        test(`0xFF:'\n'`, ()=>expect(k.getIdxOfChar('\n')).toBe(0xFF));
        test(`0x51:'ゔ'`, ()=>expect(k.getIdxOfChar('ゔ')).toBe(0x51));
        test(`0xA4:'ヵ'`, ()=>expect(k.getIdxOfChar('ヵ')).toBe(0xA4));
    })
    describe('getCharOfIdx', () => {
        //k.getCharOfIdx(
        test(`0xFF:'ぁ'`, ()=>expect(k.getCharOfIdx(0x00)).toBe('ぁ'));
        test(`0xFF:'\n'`, ()=>expect(k.getCharOfIdx(0xFF)).toBe('\n'));
    })
    describe('chars', () => {
        const k = new Ken8();
        test('len',()=>expect(k.chars.length).toBe(256));
        test(`先頭0x00:'ぁ'`,()=>expect(k.chars[0]).toBe('ぁ'));
        test(`先頭0xFF:'\\n'`,()=>expect(k.chars[255]).toBe('\n'));

        describe('相互変換', () => {
            describe(`仮名(82増減で平仮名↔片仮名。但しヵヶは対応する平仮名が無いためァアにズレる)`, () => {
;
                //test(`'ぁ'→'ァ'`,()=>expect(String.fromCodePoint(k.chars[0].codePointAt(0) + 82)).toBe('ァ'));
                test(`'ぁ'→'ァ'`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('ぁ') + 82)).toBe('ァ'));
                test(`'ゔ'→'ヴ'`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('ゔ') + 82)).toBe('ヴ'));
                test(`'ァ'→'ぁ'`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('ァ') - 82)).toBe('ぁ'));
                test(`'ヴ'→'ゔ'`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('ヴ') - 82)).toBe('ゔ'));

                test(`ヵ→ァ（ズレる）`, ()=>expect(k.getCharOfIdx(k.getIdxOfChar('ヵ') - 82)).toBe('ァ'));
                test(`ヶ→ア（ズレる）`, ()=>expect(k.getCharOfIdx(k.getIdxOfChar('ヶ') - 82)).toBe('ア'));
//                test(`ヶ（ズレる）`, ()=>expect(()=>k.getCharOfIdx(k.getIdxOfChar('ヶ') - 82)).toThrow(new TypeError(`i is not 0〜255`)));
            });
            describe(`英字(26増減で大文字↔小文字)`, () => {
                test(`'A'→'a'`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('A') + 26)).toBe('a'));
                test(`'a'→'A'`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('a') - 26)).toBe('A'));
            });
            describe(`記号(75増減で全角↔半角。但し'〜'に対応する字は無いし類似でない字形も含む)`, () => {
                test(`'〜'→'z'（ズレる）`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('〜') + 75)).toBe('z'));
                test(`'ー'→'/'`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('ー') + 75)).toBe('/'));
                test(`'・'→'+'`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('・') + 75)).toBe('+'));
                test(`'、'→','`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('、') + 75)).toBe(','));
                test(`'。'→'.'`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('。') + 75)).toBe('.'));
                test(`'？'→'?'`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('？') + 75)).toBe('?'));
                test(`'！'→'!'`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('！') + 75)).toBe('!'));
                test(`'…'→'*'`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('…') + 75)).toBe('*'));
                test(`'―'→'-'`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('―') + 75)).toBe('-'));
                test(`「→'`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('「') + 75)).toBe(`'`));
                test(`」→"`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('」') + 75)).toBe(`"`));
                test(`（→(`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('（') + 75)).toBe(`(`));
                test(`）→)`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('）') + 75)).toBe(`)`));
                test(`空白'　'→' '`,()=>expect(k.getCharOfIdx(k.getIdxOfChar('　') + 75)).toBe(` `));
            });
        });
    });
    describe('iterKen8', () => {
    });
    describe('iterUtf8', () => {

    });
    describe('toKen8', () => {
        const utf8 = `おじいさんは やまへ しばかりに いきました。`; // 23
        test(`len utf8`, ()=>expect(utf8.length).toBe(23))
        const ken8 = k.toKen8(utf8);
        test(`len`, ()=>expect(ken8.length).toBe(23))
//        console.log(ken8);
    });
    describe('toUtf8', () => {
        const ken8 = new Uint8Array([ 9, 23, 3, 20, 80, 46, 254, 67, 61, 55, 254, 22, 47, 10, 73, 42, 254, 3, 12, 61, 22, 30, 170 ]);
        const utf8 = k.toUtf8(ken8);
        test(`utf8`, ()=>expect(utf8).toBe(`おじいさんは やまへ しばかりに いきました。`));
    });




});
/*
describe("対象モジュールのテスト", () => {
  beforeAll(() => {
    // テスト全体の事前処理
  });

  afterAll(() => {
    // テスト全体の後処理
  });

  test("正常系: 期待通りの値を返す", () => {
    const add = (a, b) => a + b;
    expect(add(2, 3)).toBe(5);
  });

  test("非同期処理のテスト", async () => {
    const fetchValue = async () => ({ ok: true });
    await expect(fetchValue()).resolves.toEqual({ ok: true });
  });

  test("モック関数の呼び出し確認", () => {
    const fn = mock((x) => x * 2);
    expect(fn(4)).toBe(8);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith(4);
  });
});
*/
