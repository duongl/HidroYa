export type Point = [number, number];
export type Ink = Point[][];
export type Templates = Record<string, Ink>;

// Mẫu chữ thường viết rời. Mỗi cặp số là một điểm trên lưới 10 × 10.
const shapes: Record<string, string> = {
  a: "7371321426365776 7177",
  b: "1117 141332526465563717",
  c: "62321415263757",
  d: "646233141526375766 6067",
  e: "14645342321214263767",
  f: "61302127 0343",
  g: "6362321426375766 6269582918",
  h: "1017 1432526367",
  i: "4347 4141",
  j: "5359482817 5151",
  k: "1017 621556",
  l: "3037",
  m: "1217 13224147 44627377",
  n: "1217 1432526367",
  o: "52321415263757656352",
  p: "1219 1332526365563716",
  q: "6362321426375766 6269",
  r: "1217 143252",
  s: "623213245366573717",
  t: "30364757 1353",
  u: "12152637576662 6267",
  v: "123772",
  w: "1227445772",
  x: "1267 6217",
  y: "1236 623819",
  z: "12621767",
  đ: "646233141526375766 6067 4181",
};
export const latin: Templates = Object.fromEntries(
  Object.entries(shapes).map(([key, value]) => [
    key,
    value
      .split(" ")
      .map((line) =>
        line
          .match(/../g)!
          .map((pair) => [Number(pair[0]) * 10, Number(pair[1]) * 10]),
      ),
  ]),
);

function distance(a: Point, b: Point) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}
// Chuẩn hóa vị trí, tỉ lệ và tốc độ bút trước khi so khớp.
function sample(ink: Ink) {
  const points = ink.flat(),
    xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1]);
  const x = Math.min(...xs),
    y = Math.min(...ys),
    w = Math.max(...xs) - x,
    h = Math.max(...ys) - y;
  const scale = 1 / Math.max(w, h, 1);
  return ink.map((line) => {
    const run = [0];
    for (let i = 1; i < line.length; i++)
      run.push(run[i - 1] + distance(line[i], line[i - 1]));
    let i = 0;
    return Array.from({ length: 10 }, (_, j): Point => {
      const at = (run[run.length - 1] * j) / 9;
      while (i + 1 < line.length && run[i + 1] < at) i++;
      const a = line[i],
        b = line[i + 1] ?? a,
        t = (at - run[i]) / (run[i + 1] - run[i] || 1);
      return [
        (a[0] + t * (b[0] - a[0]) - x - w / 2) * scale,
        (a[1] + t * (b[1] - a[1]) - y - h / 2) * scale,
      ];
    });
  });
}
function cost(a: Point[], b: Point[]) {
  let forward = 0,
    reverse = 0;
  for (let j = 0; j < a.length; j++) {
    forward += distance(a[j], b[j]);
    reverse += distance(a[j], b[b.length - 1 - j]);
  }
  return Math.min(forward, reverse + 0.45) / a.length;
}
export function recognizer(bank: Templates) {
  const templates = Object.entries(bank).map(([letter, lines]) => ({
    letter,
    lines: sample(lines),
  }));
  return (ink: Ink) => {
    if (!ink.length) return [];
    const strokes = sample(ink);
    return templates
      .map(({ letter, lines }) => {
        const count = Math.max(strokes.length, lines.length);
        // Cho phép viết lệch thứ tự, nhưng ưu tiên đúng vị trí, hướng và thứ tự nét.
        const matrix = strokes.map((s, i) =>
          lines.map((l, j) => cost(s, l) + (0.08 * Math.abs(i - j)) / count),
        );
        const perLine =
          lines.reduce(
            (v, _, j) => v + Math.min(...matrix.map((row) => row[j])),
            0,
          ) / lines.length;
        const perStroke =
          matrix.reduce((v, row) => v + Math.min(...row), 0) / strokes.length;
        return {
          letter,
          score:
            (perLine + perStroke) / 2 +
            (0.24 * Math.abs(lines.length - strokes.length)) / count,
        };
      })
      .sort((a, b) => a.score - b.score)
      .slice(0, 5)
      .map((r) => r.letter);
  };
}
