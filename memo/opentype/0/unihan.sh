#!/bin/bash
set -euo pipefail

# 作業ディレクトリ作成と移動
mkdir -p unihan_work && cd unihan_work

# 1. Unihan.zip のダウンロードと展開
curl -LO https://www.unicode.org/Public/UCD/latest/ucd/Unihan.zip
unzip -o Unihan.zip

# 2. 各タグがどのファイルに何行存在するか確認
echo "=== タグの存在確認 ==="
grep -c "kIRG_JSource" Unihan_IRGSources.txt || true
grep -c "kJoyoKanji" Unihan_OtherMappings.txt || true
grep -c "kJinmeiyoKanji" Unihan_OtherMappings.txt || true
grep -c "kFrequency" Unihan_DictionaryLikeData.txt || true

# 3. 日本規格(kIRG_JSource)の典拠を持つ漢字のコードポイント一覧を抽出
# (J0=JIS X 0208, J1=JIS X 0212, J3/J3A/J4=JIS X 0213, JA/JH=統合漢字等)
awk '$2 == "kIRG_JSource" {print $1, $3}' Unihan_IRGSources.txt > j_source_kanji.txt

echo "=== 日本規格(kIRG_JSource)を持つ漢字の総数 ==="
wc -l j_source_kanji.txt
head -n 10 j_source_kanji.txt

