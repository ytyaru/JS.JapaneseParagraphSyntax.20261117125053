import csv
import unicodedata
from pathlib import Path
import pdfplumber


def is_kanji_candidate(ch: str) -> bool:
    if len(ch) != 1 or ch.isspace():
        return False
    code = ord(ch)
    # 基本ラテン・かな・半角カナを除外
    if code < 0x0080:
        return False
    if (
        0x3040 <= code <= 0x30FF
        or 0x31F0 <= code <= 0x31FF
        or 0xFF65 <= code <= 0xFF9F
    ):
        return False
    cat = unicodedata.category(ch)
    # 記号・句読点・制御文字・私用領域などを除外
    if cat.startswith(("P", "S", "Z", "C")):
        return False
    return True


def inspect_page_sample(pdf_path: Path, page_num: int) -> None:
    """指定ページのサイズと、先頭付近の文字の座標を確認するための補助関数"""
    with pdfplumber.open(str(pdf_path)) as pdf:
        page = pdf.pages[page_num - 1]
        print(f"Page {page_num}: width={page.width}, height={page.height}")
        for ch_info in page.chars[:30]:
            print(
                f"  char={ch_info['text']} "
                f"x0={ch_info['x0']:.1f} top={ch_info['top']:.1f} "
                f"x1={ch_info['x1']:.1f} bottom={ch_info['bottom']:.1f}"
            )


def extract_table_region_kanji(
    pdf_path: Path,
    start_page: int,
    end_page: int,
    bbox: tuple[float, float, float, float],
) -> list[dict[str, str]]:
    """
    start_page〜end_page（1始まり）の指定座標 bbox=(x0, top, x1, bottom) 内から
    漢字候補を重複排除して抽出する。
    """
    seen: set[str] = set()
    rows: list[dict[str, str]] = []

    with pdfplumber.open(str(pdf_path)) as pdf:
        last_page = min(end_page, len(pdf.pages))
        for p_no in range(start_page, last_page + 1):
            page = pdf.pages[p_no - 1]
            cropped = page.crop(bbox)
            text = cropped.extract_text() or ""
            for ch in text:
                if not is_kanji_candidate(ch):
                    continue
                if ch not in seen:
                    seen.add(ch)
                    cp = ord(ch)
                    rows.append({
                        "char": ch,
                        "unicode": f"U+{cp:04X}",
                        "first_page": str(p_no),
                    })
    return rows


def save_csv(rows: list[dict[str, str]], out_path: Path) -> None:
    with out_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["char", "unicode", "first_page"])
        writer.writeheader()
        writer.writerows(rows)


if __name__ == "__main__":
    pdf_file = Path("joyokanjihyo_20101130.pdf")

    # 1. まず本表が始まるページの座標を確認したい場合:
    # inspect_page_sample(pdf_file, page_num=10)

    # 2. 本表のページ範囲と座標（x0, top, x1, bottom）を指定して抽出
    # ※ 実際のページ番号・座標に合わせて書き換えてください
    target_bbox = (50.0, 70.0, 550.0, 780.0)
    extracted = extract_table_region_kanji(
        pdf_path=pdf_file,
        start_page=1,
        end_page=1,
        bbox=target_bbox,
    )
    save_csv(extracted, Path("table_kanji.csv"))
    print(f"抽出件数: {len(extracted)}")

