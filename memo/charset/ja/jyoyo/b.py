import csv
import re
import unicodedata
from pathlib import Path
from pypdf import PdfReader


def is_excluded_char(ch: str) -> bool:
    """漢字抽出の邪魔になる文字（空白・制御・ASCII・かな・約物・記号の一部）を除外"""
    if ch.isspace():
        return True
    code = ord(ch)
    # ASCII (制御文字・英数字・記号)
    if code < 0x0080:
        return True
    # ひらがな・カタカナ・仮名拡張・半角カタカナ
    if (
        0x3040 <= code <= 0x30FF
        or 0x31F0 <= code <= 0x31FF
        or 0xFF65 <= code <= 0xFF9F
    ):
        return True
    # 一般的な約物・句読点・囲み文字・罫線素片
    cat = unicodedata.category(ch)
    if cat in {"Zs", "Zl", "Zp", "Cc", "Cf", "Cn", "Co", "Cs"}:
        return True
    return False


def extract_candidates_from_pdf(pdf_path: Path) -> list[dict[str, str]]:
    reader = PdfReader(str(pdf_path))
    seen: set[str] = set()
    rows: list[dict[str, str]] = []

    for page_idx, page in enumerate(reader.pages, start=1):
        text = page.extract_text() or ""
        for ch in text:
            if is_excluded_char(ch):
                continue
            if ch not in seen:
                seen.add(ch)
                cp = ord(ch)
                rows.append({
                    "char": ch,
                    "unicode": f"U+{cp:04X}",
                    "first_page": str(page_idx),
                    "category": unicodedata.category(ch),
                })

    return rows


def save_csv(rows: list[dict[str, str]], out_path: Path) -> None:
    with out_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["char", "unicode", "first_page", "category"])
        writer.writeheader()
        writer.writerows(rows)


if __name__ == "__main__":
    pdf_path = Path("joyokanjihyo_20101130.pdf")
    out_path = Path("pdf_candidate_kanji.csv")

    extracted = extract_candidates_from_pdf(pdf_path)
    save_csv(extracted, out_path)
    print(f"抽出件数: {len(extracted)} -> {out_path}")

