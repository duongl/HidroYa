import type { Lang } from "./data";

export type Gloss = { word: string; reading: string; meaning: string };

// Key each pair by the spoken example, not the spelling of the sound
// (the two Mandarin -i finals, for example, use different tongue positions).
function pairs(text: string) {
  const result = new Map<string, Gloss[]>();
  for (const row of text.trim().split("\n")) {
    const [key, ...fields] = row.trim().split("|");
    const entries = fields.map((field) => {
      const [word, reading, meaning] = field.split(";");
      return { word, reading, meaning };
    });
    result.set(key, entries);
  }
  return result;
}
const zh = pairs(`
八|八;bā;Số tám|八月;bāyuè;Tháng tám
爬|爬;pá;Leo, bò|爬山;páshān;Leo núi
妈|妈;mā;Mẹ|妈妈;māma;Mẹ, má
飞|飞;fēi;Bay|飞机;fēijī;Máy bay
大|大;dà;To, lớn|大学;dàxué;Đại học
他|他;tā;Anh ấy|他们;tāmen;Họ
你|你;nǐ;Bạn, cậu|你好;nǐ hǎo;Xin chào
来|来;lái;Đến|回来;huílái;Trở về
歌|歌;gē;Bài hát|歌手;gēshǒu;Ca sĩ
口|口;kǒu;Miệng|入口;rùkǒu;Lối vào
好|好;hǎo;Tốt, hay|好人;hǎorén;Người tốt
鸡|鸡;jī;Con gà|鸡蛋;jīdàn;Trứng gà
七|七;qī;Số bảy|七月;qīyuè;Tháng bảy
西|西;xī;Phía tây|西瓜;xīguā;Dưa hấu
中|中;zhōng;Ở giữa|中文;Zhōngwén;Tiếng Trung
车|车;chē;Xe|汽车;qìchē;Ô tô
书|书;shū;Sách|书店;shūdiàn;Hiệu sách
日|日;rì;Ngày, mặt trời|生日;shēngrì;Sinh nhật
早|早;zǎo;Sớm|早上;zǎoshang;Buổi sáng
菜|菜;cài;Rau, món ăn|菜单;càidān;Thực đơn
三|三;sān;Số ba|三月;sānyuè;Tháng ba
一|一;yī;Số một|一月;yīyuè;Tháng một
五|五;wǔ;Số năm|五月;wǔyuè;Tháng năm
啊|啊;ā;Thán từ biểu thị sự ngạc nhiên|八;bā;Số tám
波|波;bō;Sóng|波浪;bōlàng;Sóng nước
米|米;mǐ;Gạo, mét|米饭;mǐfàn;Cơm
鱼|鱼;yú;Cá|金鱼;jīnyú;Cá vàng
爱|爱;ài;Yêu|爱好;àihào;Sở thích
杯|杯;bēi;Cốc, ly|杯子;bēizi;Cái cốc
安|安;ān;Yên, bình an|安全;ānquán;An toàn
门|门;mén;Cửa|开门;kāimén;Mở cửa
忙|忙;máng;Bận rộn|帮忙;bāngmáng;Giúp đỡ
风|风;fēng;Gió|风景;fēngjǐng;Phong cảnh
东|东;dōng;Phía đông|东方;dōngfāng;Phương Đông
二|二;èr;Số hai|二月;èryuè;Tháng hai
家|家;jiā;Nhà, gia đình|家人;jiārén;Người nhà
写|写;xiě;Viết|写字;xiězì;Viết chữ
小|小;xiǎo;Nhỏ, bé|小心;xiǎoxīn;Cẩn thận
六|六;liù;Số sáu|六月;liùyuè;Tháng sáu
天|天;tiān;Trời, ngày|天气;tiānqì;Thời tiết
心|心;xīn;Trái tim|开心;kāixīn;Vui vẻ
香|香;xiāng;Thơm|香蕉;xiāngjiāo;Chuối
星|星;xīng;Ngôi sao|星星;xīngxing;Ngôi sao
熊|熊;xióng;Con gấu|熊猫;xióngmāo;Gấu trúc
花|花;huā;Hoa|花园;huāyuán;Vườn hoa
果|果;guǒ;Quả|水果;shuǐguǒ;Trái cây
快|快;kuài;Nhanh|快乐;kuàilè;Vui vẻ
水|水;shuǐ;Nước|喝水;hē shuǐ;Uống nước
船|船;chuán;Thuyền, tàu|坐船;zuò chuán;Đi thuyền
春|春;chūn;Mùa xuân|春天;chūntiān;Mùa xuân
光|光;guāng;Ánh sáng|阳光;yángguāng;Ánh nắng
翁|翁;wēng;Ông lão|老翁;lǎowēng;Cụ ông
月|月;yuè;Tháng, mặt trăng|月亮;yuèliang;Mặt trăng
元|元;yuán;Đồng nhân dân tệ|元旦;Yuándàn;Tết Dương lịch
云|云;yún;Mây|白云;báiyún;Mây trắng
诶|诶;ê;Tiếng cảm thán dùng để gọi hoặc đáp|也;yě;Cũng
字|字;zì;Chữ|汉字;Hànzì;Chữ Hán
是|是;shì;Là, đúng|但是;dànshì;Nhưng
麻|麻;má;Tê, cây gai|芝麻;zhīma;Hạt vừng
马|马;mǎ;Ngựa|骑马;qí mǎ;Cưỡi ngựa
骂|骂;mà;Mắng|骂人;mà rén;Mắng người khác
好吗|好吗;hǎo ma;Được không|吗;ma;Trợ từ nghi vấn ở cuối câu
`);

const en = pairs(`
apple|apple;/ˈæp.əl/;Quả táo|ant;/ænt/;Con kiến
book|book;/bʊk/;Quyển sách|ball;/bɔːl/;Quả bóng
cat|cat;/kæt/;Con mèo|car;/kɑː/;Ô tô
dog|dog;/dɒɡ/;Con chó|door;/dɔː/;Cánh cửa
egg|egg;/eɡ/;Quả trứng|end;/end/;Điểm cuối
fish|fish;/fɪʃ/;Cá|fan;/fæn/;Quạt
go|go;/ɡəʊ/;Đi|game;/ɡeɪm/;Trò chơi
hat|hat;/hæt/;Mũ|hand;/hænd/;Bàn tay
ink|ink;/ɪŋk/;Mực viết|in;/ɪn/;Ở trong
jam|jam;/dʒæm/;Mứt|juice;/dʒuːs/;Nước ép
kite|kite;/kaɪt/;Diều|key;/kiː/;Chìa khóa
lamp|lamp;/læmp/;Đèn|leaf;/liːf/;Chiếc lá
moon|moon;/muːn/;Mặt trăng|milk;/mɪlk/;Sữa
nose|nose;/nəʊz/;Mũi|night;/naɪt/;Đêm
orange|orange;/ˈɒr.ɪndʒ/;Quả cam|ox;/ɒks/;Bò đực
pen|pen;/pen/;Bút|park;/pɑːk/;Công viên
queen|queen;/kwiːn/;Nữ hoàng|quick;/kwɪk/;Nhanh
red|red;/red/;Màu đỏ|rain;/reɪn/;Mưa
sun|sun;/sʌn/;Mặt trời|sea;/siː/;Biển
tea|tea;/tiː/;Trà|time;/taɪm/;Thời gian
umbrella|umbrella;/ʌmˈbrel.ə/;Cái ô|up;/ʌp/;Lên trên
van|van;/væn/;Xe tải nhỏ|voice;/vɔɪs/;Giọng nói
water|water;/ˈwɔː.tə/;Nước|wind;/wɪnd/;Gió
box|box;/bɒks/;Cái hộp|fox;/fɒks/;Con cáo
yes|yes;/jes/;Vâng, có|yellow;/ˈjel.əʊ/;Màu vàng
zoo|zoo;/zuː/;Sở thú|zero;/ˈzɪə.rəʊ/;Số không
`);

const vi = pairs(`
áo|áo;;Đồ mặc ở phần thân trên|ao;;Vùng nước nhỏ, thường do người đào
ăn|ăn;;Đưa thức ăn vào miệng, nhai và nuốt|khăn;;Mảnh vải dùng để lau, quàng hoặc đội
ấm|ấm;;Có độ nóng vừa phải, dễ chịu|nấm;;Sinh vật thường mọc ở nơi ẩm, một số loài ăn được
ba|ba;;Số đứng sau hai|bàn;;Đồ dùng có mặt phẳng để đặt đồ vật
cá|cá;;Động vật có xương sống sống dưới nước, thở bằng mang|cơm;;Gạo đã nấu chín
dê|dê;;Loài vật có sừng, thường được nuôi để lấy thịt hoặc sữa|dừa;;Cây thân cao, quả có nước ngọt
đèn|đèn;;Dụng cụ để chiếu sáng|đá;;Chất rắn tự nhiên tạo nên nhiều núi và vách
em|em;;Người cùng thế hệ nhưng ít tuổi hơn trong gia đình|sen;;Cây sống dưới nước có lá to, hoa trắng hoặc hồng
ếch|ếch;;Động vật lưỡng cư có chân sau dài, giỏi nhảy|lê;;Loại quả nhiều nước, thường có vị ngọt thanh
gà|gà;;Gia cầm nuôi để lấy thịt và trứng|gạo;;Hạt thóc đã bỏ vỏ, dùng để nấu cơm
hoa|hoa;;Bộ phận của cây thường có màu sắc và hương thơm|hồ;;Vùng nước rộng trong đất liền
in|in;;Tạo chữ hoặc hình trên giấy hay vật liệu khác|tin;;Thông tin về một sự việc
kem|kem;;Món ngọt đông lạnh|kẹo;;Món ngọt thường làm từ đường
lá|lá;;Bộ phận của cây thường có màu xanh và dạng dẹt|lúa;;Cây trồng cho hạt thóc
mây|mây;;Khối giọt nước nhỏ hoặc tinh thể băng trên trời|mưa;;Nước từ mây rơi xuống thành giọt
nón|nón;;Đồ đội đầu để che nắng, mưa|núi;;Phần đất đá nhô cao trên mặt đất
ong|ong;;Côn trùng có cánh, nhiều loài hút mật hoa|bóng;;Vật tròn dùng trong nhiều trò chơi
ô tô|ô tô;;Xe cơ giới đường bộ thường có bốn bánh trở lên|cô;;Em gái của bố hoặc cách gọi giáo viên nữ
ớt|ớt;;Quả dùng làm gia vị, thường có vị cay|bơ;;Quả có thịt mềm, béo và hạt lớn
pin|pin;;Nguồn điện nhỏ dùng cho thiết bị|pa nô;;Bảng lớn dùng để trưng bày hình ảnh, thông tin
quả|quả;;Bộ phận của cây phát triển từ hoa, thường chứa hạt|quê;;Nơi mình sinh ra hoặc gắn bó từ nhỏ
rổ|rổ;;Đồ đựng có nhiều lỗ nhỏ để thoát nước|rau;;Cây hoặc phần cây dùng làm thức ăn
sữa|sữa;;Chất lỏng giàu dinh dưỡng do động vật có vú tiết ra|sông;;Dòng nước tự nhiên lớn trên đất liền
tay|tay;;Bộ phận cơ thể từ vai đến các ngón, dùng để cầm nắm|táo;;Quả có vỏ mỏng, thịt thường giòn
uống|uống;;Đưa chất lỏng vào miệng rồi nuốt|thu;;Mùa sau mùa hạ và trước mùa đông
ướt|ướt;;Có nước hoặc chất lỏng thấm vào hay bám trên bề mặt|thư;;Lời nhắn gửi bằng chữ viết
voi|voi;;Động vật lớn có vòi dài và tai to|vườn;;Khu đất trồng cây
xe|xe;;Phương tiện có bánh dùng để di chuyển, vận chuyển|xôi;;Món ăn làm từ gạo nếp đồ chín
y tá|y tá;;Người chăm sóc người bệnh theo chuyên môn|y tế;;Hoạt động bảo vệ và chăm sóc sức khỏe
chim|chim;;Động vật có lông vũ, mỏ và cánh|chó;;Vật nuôi thường dùng để giữ nhà hoặc làm bạn
ghế|ghế;;Đồ dùng để ngồi|ghé;;Dừng lại thăm trong thời gian ngắn
gió|gió;;Không khí chuyển động|giày;;Đồ mang ở chân, thường bao kín cả bàn chân
khăn|khăn;;Mảnh vải dùng để lau, quàng hoặc đội|khế;;Quả có múi nổi thành cạnh, cắt ngang giống ngôi sao
ngô|ngô;;Cây lương thực có hạt mọc thành hàng trên bắp|ngựa;;Động vật có bờm, thường dùng để cưỡi hoặc kéo xe
nghỉ|nghỉ;;Tạm ngừng hoạt động để lấy lại sức|nghe;;Tiếp nhận âm thanh bằng tai
nhà|nhà;;Công trình dùng để ở|nhỏ;;Có kích thước dưới mức thông thường
phố|phố;;Đường trong đô thị có nhà cửa hai bên|phở;;Món ăn có bánh làm từ gạo, thường dùng với nước dùng và thịt
thỏ|thỏ;;Động vật có tai dài, đuôi ngắn, di chuyển bằng cách nhảy|thuyền;;Phương tiện nhỏ đi trên mặt nước
tre|tre;;Cây thân có đốt, thường mọc thành bụi|trăng;;Thiên thể quay quanh Trái Đất
con ma|con ma;;Hình bóng người đã mất theo quan niệm dân gian|hoa mai;;Hoa thường nở vào dịp Tết, phổ biến nhất là màu vàng
mặn mà|mặn mà;;Có nét duyên đằm thắm hoặc hương vị đậm đà|bà;;Mẹ của bố hoặc mẹ
gò má|gò má;;Phần nhô cao ở hai bên mặt, phía dưới mắt|lá cây;;Bộ phận của cây thường có màu xanh, giúp cây quang hợp
mồ mả|mồ mả;;Nơi chôn cất người đã mất|cửa;;Lối ra vào nhà hoặc phòng
mã số|mã số;;Dãy số dùng để nhận diện, phân loại|ngã tư;;Chỗ hai đường giao nhau tạo thành bốn hướng
cây mạ|cây mạ;;Cây lúa non trước khi được cấy|mẹ;;Người phụ nữ sinh ra hoặc nuôi dưỡng con
`);

const ja = pairs(`
あ|雨;あめ;Mưa|朝;あさ;Buổi sáng
い|犬;いぬ;Con chó|家;いえ;Nhà
う|海;うみ;Biển|歌;うた;Bài hát
え|駅;えき;Nhà ga|絵;え;Tranh
お|お茶;おちゃ;Trà|音;おと;Âm thanh
か|傘;かさ;Cái ô|川;かわ;Sông
き|木;き;Cây|切手;きって;Tem thư
く|車;くるま;Ô tô|雲;くも;Mây
け|毛;け;Lông, tóc|消しゴム;けしゴム;Cục tẩy
こ|子供;こども;Trẻ em|声;こえ;Giọng nói
さ|桜;さくら;Hoa anh đào|魚;さかな;Cá
し|白;しろ;Màu trắng|塩;しお;Muối
す|寿司;すし;Cơm sushi|砂;すな;Cát
せ|世界;せかい;Thế giới|先生;せんせい;Thầy, cô giáo
そ|空;そら;Bầu trời|外;そと;Bên ngoài
た|卵;たまご;Trứng|竹;たけ;Tre
ち|地図;ちず;Bản đồ|父;ちち;Bố của mình
つ|月;つき;Mặt trăng|机;つくえ;Bàn học, bàn làm việc
て|手;て;Bàn tay|手紙;てがみ;Lá thư
と|鳥;とり;Chim|時計;とけい;Đồng hồ
な|夏;なつ;Mùa hè|名前;なまえ;Tên
に|肉;にく;Thịt|庭;にわ;Sân vườn
ぬ|布;ぬの;Vải|ぬいぐるみ;ぬいぐるみ;Thú nhồi bông
ね|猫;ねこ;Con mèo|寝る;ねる;Đi ngủ
の|飲む;のむ;Uống|野原;のはら;Cánh đồng
は|花;はな;Hoa|春;はる;Mùa xuân
ひ|火;ひ;Lửa|人;ひと;Người
ふ|冬;ふゆ;Mùa đông|船;ふね;Thuyền
へ|部屋;へや;Phòng|蛇;へび;Rắn
ほ|星;ほし;Ngôi sao|本;ほん;Sách
ま|窓;まど;Cửa sổ|町;まち;Thị trấn
み|水;みず;Nước|耳;みみ;Tai
む|虫;むし;Côn trùng|村;むら;Làng
め|目;め;Mắt|眼鏡;めがね;Kính mắt
も|森;もり;Rừng|桃;もも;Quả đào
や|山;やま;Núi|野菜;やさい;Rau
ゆ|雪;ゆき;Tuyết|夢;ゆめ;Giấc mơ
よ|夜;よる;Ban đêm|読む;よむ;Đọc
ら|来年;らいねん;Năm sau|来月;らいげつ;Tháng sau
り|りんご;りんご;Quả táo|りす;りす;Con sóc
る|留守;るす;Vắng nhà|留守番;るすばん;Trông nhà
れ|冷蔵庫;れいぞうこ;Tủ lạnh|練習;れんしゅう;Luyện tập
ろ|六;ろく;Số sáu|廊下;ろうか;Hành lang
わ|私;わたし;Tôi|分かる;わかる;Hiểu
を|を;を;Trợ từ đánh dấu đối tượng của hành động|本を読む;ほんをよむ;Đọc sách
ん|本;ほん;Sách|パン;パン;Bánh mì
`);

const words = { ja, zh, en, vi };
export function soundGlossary(code: Lang) {
  const byWord = new Map<string, Gloss>();
  for (const entries of words[code].values())
    for (const entry of entries) byWord.set(entry.word, entry);
  return Array.from(byWord.values());
}
export function soundWords(code: Lang, example: string) {
  const key =
    code === "ja" && /^[ァ-ヶ]$/.test(example)
      ? String.fromCharCode(example.charCodeAt(0) - 96)
      : example;
  return words[code].get(key) ?? [];
}

export function findSoundWord(code: Lang, term: string) {
  const key = term.trim().normalize().toLowerCase();
  for (const entries of words[code].values()) {
    const entry = entries.find((item) => item.word === key);
    if (entry) return entry;
  }
}
