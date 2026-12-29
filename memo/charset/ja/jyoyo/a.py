import csv
import re
from pathlib import Path
from pypdf import PdfReader

# 対象とする主な漢字ブロック（CJK統合漢字 / 拡張A / 互換漢字 / 拡張B以降）
KANJI_PATTERN = re.compile(
    r"["
    r"\u3400-\u4DBF"      # CJK Unified Ideographs Extension A
    r"\u4E00-\u9FFF"      # CJK Unified Ideographs
    r"\uF900-\uFAFF"      # CJK Compatibility Ideographs
    r"\U00020000-\U0002A6DF"  # Extension B
    r"\U0002A700-\U0002B73F"  # Extension C
    r"\U0002B740-\U0002B81F"  # Extension D
    r"\U0002B820-\U0002CEAF"  # Extension E
    r"\U0002CEB0-\U0002EBEF"  # Extension F
    r"\U0002F800-\U0002FA1F"  # CJK Compatibility Ideographs Supplement
    r"\U00030000-\U0003134F"  # Extension G
    r"]"
)


def extract_kanji_from_pdf(pdf_path: Path) -> list[str]:
    reader = PdfReader(str(pdf_path))
    seen: set[str] = set()
    ordered_kanji: list[str] = []

    for page in reader.pages:
        text = page.extract_text() or ""
        for ch in KANJI_PATTERN.findall(text):
            if ch not in seen:
                seen.add(ch)
                ordered_kanji.append(ch)

    return ordered_kanji


def save_kanji_csv(kanji_list: list[str], out_csv: Path) -> None:
    with out_csv.open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["char", "unicode", "codepoint_hex"])
        for ch in kanji_list:
            cp = ord(ch)
            writer.writerow([ch, f"U+{cp:04X}", f"{cp:04X}"])


def load_external_kanji_set(txt_or_csv_path: Path, column_index: int = 0) -> set[str]:
    """外部ファイル（1列に漢字があるCSV/TSV/TXT想定）から漢字集合を読み込む"""
    result: set[str] = set()
    with txt_or_csv_path.open("r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            parts = re.split(r"[,\t]", line)
            target = parts[column_index].strip().strip('"') if column_index < len(parts) else ""
            for ch in KANJI_PATTERN.findall(target):
                result.add(ch)
    return result


def compare_sets(pdf_kanji: list[str], ext_set: set[str]) -> None:
    pdf_set = set(pdf_kanji)
    both = pdf_set & ext_set
    only_pdf = [ch for ch in pdf_kanji if ch not in ext_set]
    only_ext = sorted(ext_set - pdf_set)

    print(f"PDF抽出ユニーク漢字数: {len(pdf_set)}")
    print(f"外部リスト漢字数:      {len(ext_set)}")
    print(f"一致数:                {len(both)}")
    print(f"PDFのみにある文字数:   {len(only_pdf)} -> {''.join(only_pdf[:100])}")
    print(f"外部のみにある文字数:  {len(only_ext)} -> {''.join(only_ext[:100])}")


if __name__ == "__main__":
    pdf_file = Path("joyokanjihyo_20101130.pdf")
    out_csv = Path("extracted_kanji.csv")
    external_file = Path("external_kanji.csv")  # 比較したい外部一覧ファイル

    kanji_list = extract_kanji_from_pdf(pdf_file)
    save_kanji_csv(kanji_list, out_csv)
    print(f"保存完了: {out_csv} ({len(kanji_list)}字)")

    if external_file.exists():
        ext_kanji = load_external_kanji_set(external_file, column_index=0)
        compare_sets(kanji_list, ext_kanji)

