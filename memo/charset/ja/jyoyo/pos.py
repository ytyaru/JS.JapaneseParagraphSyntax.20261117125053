import pdfplumber

with pdfplumber.open("joyokanjihyo_20101130.pdf") as pdf:
    page = pdf.pages[10]  # 0始まりなので11ページ目は index 10
    for c in page.chars:
        if c["text"] in {"亜", "哀", "挨"}:
            print(c["text"], "x0=", round(c["x0"], 2), "x1=", round(c["x1"], 2), "top=", round(c["top"], 2))

