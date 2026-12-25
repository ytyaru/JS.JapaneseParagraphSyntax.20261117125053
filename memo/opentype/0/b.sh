python3 -c '
from collections import defaultdict
ku_chars = defaultdict(list)

with open("jisx0213-2004-std.txt", encoding="utf-8") as f:
    for line in f:
        if line.startswith("#") or not line.strip():
            continue
        parts = line.split("\t")
        jis, ucs = parts[0], parts[1].strip()
        if jis.startswith("3-") and ucs.startswith("U+"):
            ku = int(jis[2:4], 16) - 0x20
            if 1 <= ku <= 13:
                codes = [int(c, 16) for c in ucs[2:].split("+") if c]
                ku_chars[ku].append("".join(chr(c) for c in codes))

for ku in sorted(ku_chars):
    chars = "".join(ku_chars[ku])
    print(f"=== {ku:02d}区 ({len(ku_chars[ku])}字) ===")
    print(chars)
    print()
' > jis_non_kanji_summary.txt

cat jis_non_kanji_summary.txt
