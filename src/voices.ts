export const voices = {
  ja: { title: "Tiếng Nhật", demo: "今日はいい天気ですね。" },
  zh: { title: "Phổ thông", demo: "今天天气很好。" },
  en: { title: "Anh · Anh", demo: "It’s a beautiful day today." },
  "vi-north": {
    title: "Miền Bắc",
    demo: "Sáng nay trời thật đẹp, chúng ta đi dạo nhé.",
  },
  "vi-central": {
    title: "Miền Trung",
    demo: "Sáng nay trời thật đẹp, chúng ta đi dạo nhé.",
  },
  "vi-south": {
    title: "Miền Nam",
    demo: "Sáng nay trời thật đẹp, chúng ta đi dạo nhé.",
  },
};
export type Speaker = keyof typeof voices;
export const ids = Object.keys(voices) as Speaker[];
export const hira =
  "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもや ゆ よらりるれろわ   をん";
export const chat = [
  ["こんにちは。学生ですか。", "Chào bạn. Bạn là sinh viên à?"],
  ["はい、そうです。", "Vâng, đúng rồi."],
  ["それは何の本ですか。", "Đó là sách gì vậy?"],
  ["日本語の本です。", "Là sách tiếng Nhật."],
];
