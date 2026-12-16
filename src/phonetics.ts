// label | name or transcription | example | focus | pose | spoken example | extra tip
export type Sound = {
  label: string;
  name: string;
  example: string;
  focus: string;
  pose: string;
  audio: string;
  note: string;
  gap?: boolean;
};
export type Group = { title: string; description: string; items: Sound[] };
function group(title: string, description: string, lines: string): Group {
  return {
    title,
    description,
    items: lines
      .trim()
      .split("\n")
      .map((row) => {
        const [label, name, example, focus, pose, audio = example, note = ""] =
          row.split("|");
        return { label, name, example, focus, pose, audio, note };
      }),
  };
}
const en = group(
  "Chữ cái",
  "26 chữ hoa và chữ thường. Phiên âm IPA dưới mỗi chữ là cách đọc tên chữ theo giọng Anh.",
  `
A|/eɪ/|apple|/æ/|ae|A, apple.
B|/biː/|book|/b/|closed|B, book.
C|/siː/|cat|/k/|back|C, cat.|Trước e, i, y, chữ c cũng thường đọc là /s/.
D|/diː/|dog|/d/|tip|D, dog.
E|/iː/|egg|/e/|e|E, egg.
F|/ef/|fish|/f/|lip|F, fish.
G|/dʒiː/|go|/ɡ/|back|G, go.
H|/eɪtʃ/|hat|/h/|open|H, hat.|Thở nhẹ qua miệng trước nguyên âm.
I|/aɪ/|ink|/ɪ/|i|I, ink.
J|/dʒeɪ/|jam|/dʒ/|sh|J, jam.|Chặn hơi ngắn rồi nhả, có rung thanh quản.
K|/keɪ/|kite|/k/|back|K, kite.
L|/el/|lamp|/l/|l|L, lamp.
M|/em/|moon|/m/|nasal|M, moon.
N|/en/|nose|/n/|n|N, nose.
O|/əʊ/|orange|/ɒ/|o|O, orange.
P|/piː/|pen|/p/|closed|P, pen.|Nhả môi kèm một luồng hơi.
Q|/kjuː/|queen|/kw/|back|Q, queen.|Sau /k/, tròn môi thật nhanh để chuyển sang /w/.
R|/ɑː/|red|/r/|r|R, red.
S|/es/|sun|/s/|s|S, sun.
T|/tiː/|tea|/t/|tip|T, tea.|Bật hơi nhẹ.
U|/juː/|umbrella|/ʌ/|mid|U, umbrella.
V|/viː/|van|/v/|lip|V, van.|Để thanh quản rung.
W|/ˈdʌbəljuː/|water|/w/|u|W, water.|Mở nhanh sang nguyên âm tiếp theo.
X|/eks/|box|/ks/|back|X, box.|Âm ở cuối từ. Sau /k/, đưa lưỡi về phía trước để tạo /s/.
Y|/waɪ/|yes|/j/|i|Y, yes.|Lướt ngay sang /e/.
Z|/zed/|zoo|/z/|s|Z, zoo.|Giữ độ rung của thanh quản.`,
);
const vi = group(
  "Chữ cái",
  "29 chữ · Bên dưới là tên chữ. Nghe tên chữ và từ ví dụ theo giọng đã chọn.",
  `
A|a|áo|a|open|A, áo.
Ă|á|ăn|ă|open|Á, ăn.|Đọc ngắn hơn a.
Â|ớ|ấm|â|mid|Ớ, ấm.|Đọc ngắn hơn ơ.
B|bê|ba|b|closed|Bê, ba.
C|xê|cá|c|back|Xê, cá.
D|dê|dê|d|s|Dê, con dê.|Có thể gần âm y ở nhiều vùng phía Nam.
Đ|đê|đèn|đ|tip|Đê, đèn.
E|e|em|e|ae|E, em.
Ê|ê|ếch|ê|e|Ê, ếch.
G|giê|gà|g|velar|Giê, gà.
H|hát|hoa|h|open|Hát, hoa.|Thở nhẹ trước khi tròn môi.
I|i ngắn|in|i|i|I ngắn, in.
K|ca|kem|k|back|Ca, kem.
L|e-lờ|lá|l|l|E lờ, lá.
M|em-mờ|mây|m|nasal|Em mờ, mây.
N|en-nờ|nón|n|n|En nờ, nón.
O|o|ong|o|o|O, ong.
Ô|ô|ô tô|ô|round|Ô, ô tô.
Ơ|ơ|ớt|ơ|mid|Ơ, ớt.
P|pê|pin|p|closed|Pê, pin.
Q|quy|quả|qu|back|Quy, quả.|Q đi cùng u. Ở nhiều vùng phía Nam, qu có thể gần /w/.
R|e-rờ|rổ|r|r|E rờ, rổ.|Cách đọc r thay đổi theo vùng, có nơi gần âm d.
S|ét-sì|sữa|s|sh|Ét xì, sữa.|Nhiều người miền Bắc đọc gần âm x.
T|tê|tay|t|tip|Tê, tay.
U|u|uống|u|u|U, uống.
Ư|ư|ướt|ư|unround|Ư, ướt.
V|vê|voi|v|lip|Vê, voi.|Ở một số vùng, v có thể được đọc gần y.
X|ích-xì|xe|x|s|Ích xì, xe.
Y|i dài|y tá|y|i|I dài, y tá.`,
);
const clusters = group(
  "Chữ ghép",
  "Các tổ hợp chữ thường gặp ở đầu tiếng.",
  `
ch|chờ|chim|ch|palatal|Con chim.
gh|gờ|ghế|gh|velar|Cái ghế.
gi|giờ|gió|gi|s|Cơn gió.|Ở miền Nam thường đọc gần y.
kh|khờ|khăn|kh|velar|Cái khăn.
ng|ngờ|ngô|ng|ng|Bắp ngô.
ngh|ngờ|nghỉ|ngh|ng|Nghỉ ngơi.
nh|nhờ|nhà|nh|nh|Ngôi nhà.|Cho hơi ra mũi.
ph|phờ|phố|ph|lip|Đường phố.
qu|quờ|quả|qu|back|Quả cam.|Lướt nhanh sang âm đệm tròn môi.
th|thờ|thỏ|th|tip|Con thỏ.|Bật hơi rõ khi hạ lưỡi.
tr|trờ|tre|tr|retro|Cây tre.|Một số vùng đọc gần âm ch.`,
);
const tones = group(
  "Thanh điệu",
  "Sáu thanh tiếng Việt. Đường giọng có thể khác nhau theo vùng.",
  `
ma|ngang|con ma|ngang|open|Con ma.|Giữ giọng tương đối đều.
mà|huyền|mặn mà|huyền|open|Mặn mà.|Hạ dần giọng.
má|sắc|gò má|sắc|open|Gò má.|Đưa giọng lên cao.
mả|hỏi|mồ mả|hỏi|open|Mồ mả.|Hạ giọng rồi nâng nhẹ.
mã|ngã|mã số|ngã|open|Mã số.|Giọng miền Bắc thường ngắt nhẹ rồi đi lên.
mạ|nặng|cây mạ|nặng|open|Cây mạ.|Hạ giọng và kết thúc gọn.`,
);
const initials = group(
  "Thanh mẫu",
  "21 phụ âm đầu. Hai ký hiệu y và w được xếp riêng ở cuối bảng.",
  `
b|bā|八|b|closed|八|Nhả môi nhẹ, không bật hơi mạnh.
p|pá|爬|p|closed|爬|Bật hơi mạnh khi mở môi.
m|mā|妈|m|nasal|妈
f|fēi|飞|f|lip|飞
d|dà|大|d|tip|大|Nhả lưỡi nhẹ, không bật hơi mạnh.
t|tā|他|t|tip|他|Bật hơi mạnh.
n|nǐ|你|n|n|你
l|lái|来|l|l|来
g|gē|歌|g|back|歌|Không bật hơi mạnh.
k|kǒu|口|k|back|口|Bật hơi rõ.
h|hǎo|好|h|velar|好
j|jī|鸡|j|palatal|鸡|Nhả hơi nhẹ.
q|qī|七|q|palatal|七|Bật hơi mạnh.
x|xī|西|x|front|西
zh|zhōng|中|zh|retro|中|Chặn rồi nhả hơi nhẹ.
ch|chē|车|ch|retro|车|Bật hơi mạnh.
sh|shū|书|sh|retro|书|Giữ khe cho hơi đi qua.
r|rì|日|r|retro|日|Giữ rung thanh quản.
z|zǎo|早|z|s|早|Chặn ngắn rồi nhả nhẹ.
c|cài|菜|c|s|菜|Chặn ngắn rồi bật hơi.
s|sān|三|s|s|三
y|yī|一|y|i|一|Ký hiệu mở đầu âm tiết không có thanh mẫu, như yi, ya, yu.
w|wǔ|五|w|u|五|Ký hiệu mở đầu âm tiết không có thanh mẫu, như wu, wa, wei.`,
);
const finals = group(
  "Vận mẫu",
  "39 vận mẫu, gồm hai cách đọc -i. Sau phụ âm, iou, uei, uen được viết gọn thành iu, ui, un.",
  `
a|ā|啊|a|open
o|bō|波|o|round
e|gē|歌|e|mid
i|mǐ|米|i|i
u|wǔ|五|u|u
ü|yú|鱼|ü|y|鱼|Giữ lưỡi ở tư thế i nhưng tròn môi.
ai|ài|爱|ai|open-i
ei|bēi|杯|ei|e-i
ao|hǎo|好|ao|open-u
ou|kǒu|口|ou|round-u
an|ān|安|an|open-n
en|mén|门|en|mid-n
ang|máng|忙|ang|open-ng
eng|fēng|风|eng|mid-ng
ong|dōng|东|ong|round-ng
er|èr|二|er|r
ia|jiā|家|ia|i-open
ie|xiě|写|ie|i-ae
iao|xiǎo|小|iao|i-open-u
iou|liù|六|iou|i-round-u|六|Sau phụ âm viết tắt là iu.
ian|tiān|天|ian|i-ae-n
in|xīn|心|in|i-n
iang|xiāng|香|iang|i-open-ng
ing|xīng|星|ing|i-ng
iong|xióng|熊|iong|y-round-ng
ua|huā|花|ua|u-open
uo|guǒ|果|uo|u-o
uai|kuài|快|uai|u-open-i
uei|shuǐ|水|uei|u-e-i|水|Sau phụ âm viết tắt là ui.
uan|chuán|船|uan|u-open-n
uen|chūn|春|uen|u-mid-n|春|Sau phụ âm viết tắt là un.
uang|guāng|光|uang|u-open-ng
ueng|wēng|翁|ueng|u-mid-ng|翁|Đứng riêng viết là weng.
üe|yuè|月|üe|y-ae
üan|yuán|元|üan|y-ae-n
ün|yún|云|ün|y-n|云|Sau j, q, x và y, ü bỏ hai chấm.
ê|ê|诶|ê|ae|诶|Ít đứng riêng. Thường gặp âm này trong ie và üe.
-i|zì|字|-i|s|字|Sau z, c, s giữ đầu lưỡi gần răng, không đọc như i trong mǐ.
-i|shì|是|-i|retro|是|Sau zh, ch, sh, r giữ lưỡi hơi cong.`,
);
const ztones = group(
  "Thanh điệu",
  "Bốn thanh chính và thanh nhẹ. Nghe cùng vần a để so sánh.",
  `
mā|thanh 1|妈|ā|open|妈|Giữ giọng cao, ngang.
má|thanh 2|麻|á|open|麻|Nâng giọng từ trung bình lên cao.
mǎ|thanh 3|马|ǎ|open|马|Hạ thấp rồi nâng giọng khi đọc riêng.
mà|thanh 4|骂|à|open|骂|Hạ nhanh từ cao xuống thấp.
ma|thanh nhẹ|好吗|ma|open|好吗？|Đọc ma nhẹ và ngắn ở cuối câu hǎo ma.`,
);
export const alphabets = {
  en: [en],
  vi: [vi, clusters, tones],
  zh: [initials, finals, ztones],
};
