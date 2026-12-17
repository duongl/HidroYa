// Chỉ chuẩn hóa cách viết của các từ trong câu đang luyện.
const japaneseReadings: Record<string, string> = {
  桜: "さくら",
  咲き: "さき",
  私: "わたし",
  学生: "がくせい",
  本: "ほん",
  読み: "よみ",
  友達: "ともだち",
  駅: "えき",
  会い: "あい",
  旅行: "りょこう",
  準備: "じゅんび",
  約束: "やくそく",
  守って: "まもって",
  経験: "けいけん",
  生かし: "いかし",
  自然: "しぜん",
  大切: "たいせつ",
  失敗: "しっぱい",
  成長: "せいちょう",
  柔軟: "じゅうなん",
  対応: "たいおう",
  求め: "もとめ",
  提案: "ていあん",
  検討: "けんとう",
  上で: "うえで",
  決め: "きめ",
  地域: "ちいき",
  貢献: "こうけん",
  鋭い: "するどい",
  洞察: "どうさつ",
  解決: "かいけつ",
  糸口: "いとぐち",
  影響: "えいきょう",
  懸念: "けねん",
  品質: "ひんしつ",
  関して: "かんして",
  妥協: "だきょう",
  許さ: "ゆるさ",
};
function spelling(target: string, heard: string, locale: string) {
  const text = heard.normalize("NFKC");
  if (locale.startsWith("ja")) {
    let normalized = text
      .replace(/\s/g, "")
      .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
    for (const [kanji, kana] of Object.entries(japaneseReadings)) {
      if (target.includes(kanji))
        normalized = normalized.replaceAll(kana, kanji);
    }
    return normalized;
  }
  if (locale.startsWith("zh")) {
    const traditional =
      "這書時嗎樂謝幫這裡環選擇習堅練進們標氣響賽種趨勢變價值決謹負責協調辭還複斟酌夠場變權後";
    const simplified =
      "这书时吗乐谢帮这里环选择习坚练进们标气响赛种趋势变价值决谨负责协调辞还复斟酌够场变权后";
    return Array.from(
      text.replace(/\s/g, ""),
      (c) => simplified[traditional.indexOf(c)] ?? c,
    ).join("");
  }
  return text.replaceAll("’", "'");
}
// Khoảng cách chỉnh sửa tối thiểu, truy vết để phân biệt từ thừa và từ thiếu.
function tokens(text: string, locale: string) {
  const parts = new Intl.Segmenter(locale, { granularity: "word" }).segment(
    text.normalize("NFKC"),
  );
  return Array.from(parts)
    .filter((p) => p.isWordLike)
    .map((p) => p.segment);
}
export function scoreSpeech(target: string, heard: string, locale: string) {
  const a = tokens(target.replaceAll("’", "'"), locale),
    b = tokens(spelling(target, heard, locale), locale);
  const same = (i: number, j: number) =>
    a[i].toLocaleLowerCase(locale) === b[j].toLocaleLowerCase(locale);
  const cost = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => i || j),
  );
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      cost[i][j] = Math.min(
        cost[i - 1][j] + 1,
        cost[i][j - 1] + 1,
        cost[i - 1][j - 1] + Number(!same(i - 1, j - 1)),
      );
  let i = a.length,
    j = b.length;
  const score = Math.max(
    0,
    Math.round(100 * (1 - cost[i][j] / Math.max(1, i))),
  );
  const words = a.map((word) => ({ word, ok: false })),
    extra: string[] = [];
  while (i || j) {
    if (
      i &&
      j &&
      cost[i][j] === cost[i - 1][j - 1] + Number(!same(i - 1, j - 1))
    ) {
      i--;
      j--;
      words[i].ok = same(i, j);
    } else if (i && cost[i][j] === cost[i - 1][j] + 1) i--;
    else extra.unshift(b[--j]);
  }
  return { score, words, extra };
}
