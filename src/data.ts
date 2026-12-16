export const languages = {
  ja: {
    name: "Nhật",
    native: "日本語",
    greet: "こんにちは！",
    voice: "ja-JP",
    words: "聞く 話す 読む 書く",
    exam: "JLPT",
    levels: ["N5", "N4", "N3", "N2", "N1"],
    dict: "Jisho",
    url: "https://jisho.org/search/",
    video: "SEXnKBz7J-s",
    resource: "https://samplequestions.jlpt.jp/e/index.cgi",
    res: "Câu hỏi mẫu JLPT",
    sound: "あ",
    tip: "Mở miệng tự nhiên, hạ lưỡi, giữ âm a ngắn và đều. Tập từng nhịp a – ka – sa.",
    scene: "Hai bạn học ngắm đoàn tàu ven biển dưới tán anh đào.",
  },
  zh: {
    name: "Trung",
    native: "中文",
    greet: "你好！",
    voice: "zh-CN",
    words: "听 说 读 写",
    exam: "HSK",
    levels: ["1", "2", "3", "4", "5", "6", "7–9"],
    dict: "MDBG",
    url: "https://www.mdbg.net/chinese/dictionary?page=worddict&wdrst=0&wdqb=",
    video: "Wk8LforE3fg",
    resource: "https://www.chinesetest.cn/",
    res: "Chinese Test • HSK",
    sound: "ā",
    tip: "Hạ hàm, giữ đầu lưỡi gần răng dưới. Kéo âm a cao và ngang, sau đó thử với mā.",
    scene: "Gấu trúc, thư quyển và cổ trấn trong nắng chiều.",
  },
  en: {
    name: "Anh",
    native: "English",
    greet: "Hello there!",
    voice: "en-GB",
    words: "Listening Speaking Reading Writing",
    exam: "",
    levels: ["A1", "A2", "B1", "B2", "C1", "C2", "IELTS", "TOEIC"],
    dict: "Cambridge",
    url: "https://dictionary.cambridge.org/dictionary/english-vietnamese/",
    video: "fdRmGvmeY1U",
    resource:
      "https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test",
    res: "Đề mẫu IELTS Academic",
    sound: "cat",
    tip: "Với /æ/ trong cat, hạ hàm, giữ phần trước lưỡi thấp và môi hơi bè. So sánh cat với cut.",
    scene: "Xe buýt hai tầng và tháp đồng hồ bên sông Thames.",
  },
  vi: {
    name: "Việt",
    native: "Tiếng Việt",
    greet: "Xin chào!",
    voice: "vi-VN",
    words: "Nghe Nói Đọc Viết",
    exam: "Bậc",
    levels: ["1", "2", "3", "4", "5", "6"],
    dict: "Wiktionary",
    url: "https://vi.wiktionary.org/wiki/",
    video: "fIMAiUbqze4",
    resource:
      "https://vietnamesestudies.tdtu.edu.vn/danh-gia-nang-luc-tieng-viet/de-thi-mau",
    res: "Đề mẫu tiếng Việt · ĐH Tôn Đức Thắng",
    sound: "ba",
    tip: "Khép môi ở âm b, sau đó hạ hàm, mở môi và hạ lưỡi cho âm a. Giữ giọng ngang.",
    scene:
      "Minh họa biển đảo Hoàng Sa, Trường Sa với cờ Việt Nam và chiến sĩ hải quân.",
  },
};
export type Lang = keyof typeof languages;
export const codes = Object.keys(languages) as Lang[];
export const skills = ["Nghe", "Nói", "Đọc", "Viết"];
export const japaneseBook = {
  id: "ja-textbook",
  language: "ja",
  title: "日本語大好き 1 · 愛學日本語",
  kind: "supplement",
  url: "https://www.jlbooks.com.tw/book/book_more.asp?Booksid=1367",
};
// Mỗi dòng gồm từ, phiên âm, nghĩa, ví dụ, bản dịch và gợi ý.
const raw = {
  ja: `桜|さくら · sakura|Hoa anh đào|桜が咲きました。|Hoa anh đào đã nở.|Nhớ ba nhịp sa • ku • ra. Bộ 木 bên trái gợi hình cây.
学生|がくせい · gakusei|Học sinh, sinh viên|私は学生です。|Tôi là sinh viên.|Khi は đánh dấu chủ đề, hãy đọc là wa. A は B です dùng để giới thiệu.
本|ほん · hon|Sách|本を読みます。|Tôi đọc sách.|Chữ 木 thêm một nét ở gốc thành 本. Đọc trợ từ を là o.
友達|ともだち · tomodachi|Bạn bè|友達と駅で会います。|Tôi gặp bạn ở ga.|と đi sau người cùng tham gia, で đứng sau nơi hành động diễn ra.
準備|じゅんび · junbi|Chuẩn bị|旅行の準備をしています。|Tôi đang chuẩn bị cho chuyến đi.|Ghép danh từ 準備 với する để tạo động từ.
約束|やくそく · yakusoku|Lời hứa|約束を守ってください。|Hãy giữ lời hứa.|Ghi nhớ cả cụm 約束を守る, nghĩa đen là bảo vệ lời hứa.
経験|けいけん · keiken|Kinh nghiệm|この経験を生かしたいです。|Tôi muốn vận dụng kinh nghiệm này.|Cặp âm kei và ken có cùng phụ âm đầu.
自然|しぜん · shizen|Thiên nhiên|自然を大切にしましょう。|Hãy trân trọng thiên nhiên.|～ましょう rủ người nghe cùng hành động.
成長|せいちょう · seichō|Sự trưởng thành|失敗は成長につながる。|Thất bại dẫn đến trưởng thành.|長 gợi sự lớn lên. Ghi nhớ cụm ～につながる.
柔軟|じゅうなん · jūnan|Linh hoạt|柔軟な対応が求められる。|Cần có cách ứng phó linh hoạt.|柔 và 軟 đều gợi sự mềm mại. Thêm な trước danh từ.
検討|けんとう · kentō|Xem xét|提案を検討した上で決めます。|Tôi sẽ quyết định sau khi xem xét đề xuất.|Sau động từ dạng た, 上で diễn tả bước tiếp theo.
貢献|こうけん · kōken|Đóng góp|地域に貢献したい。|Tôi muốn đóng góp cho địa phương.|Đối tượng hưởng lợi đi cùng に.
洞察|どうさつ · dōsatsu|Sự thấu hiểu|鋭い洞察が解決の糸口になった。|Nhận định sâu sắc đã gợi ra hướng giải quyết.|Học cùng 鋭い để nhấn mạnh sự sắc bén.
懸念|けねん · kenen|Mối lo ngại|影響が懸念されている。|Tác động đang gây lo ngại.|Thể bị động hay gặp trong văn phong tin tức.
妥協|だきょう · dakyō|Sự thỏa hiệp|品質に関しては妥協を許さない。|Về chất lượng thì không chấp nhận thỏa hiệp.|に関しては khoanh vùng chủ đề đang bàn.`,
  zh: `你好|nǐ hǎo|Xin chào|你好，我叫安。|Xin chào, tôi tên An.|Khi hai thanh ba đứng liền nhau, thanh đầu đọc gần như thanh hai.
水|shuǐ|Nước|我想喝水。|Tôi muốn uống nước.|Nét giữa như dòng sông, hai bên như nước bắn.
书|shū|Sách|这是我的书。|Đây là sách của tôi.|Đặt 的 sau người sở hữu.
时间|shíjiān|Thời gian|你有时间吗？|Bạn có thời gian không?|吗 ở cuối biến câu kể thành câu hỏi có hoặc không.
快乐|kuàilè|Vui vẻ|祝你生日快乐！|Chúc bạn sinh nhật vui vẻ!|Nhớ qua câu chúc sinh nhật.
帮助|bāngzhù|Giúp đỡ|谢谢你的帮助。|Cảm ơn sự giúp đỡ của bạn.|Đọc thanh một rồi hạ nhanh ở thanh bốn.
环境|huánjìng|Môi trường|这里的环境很好。|Môi trường ở đây rất tốt.|Nhớ cụm 保护环境 là bảo vệ môi trường.
选择|xuǎnzé|Lựa chọn|这是我的选择。|Đây là lựa chọn của tôi.|扌 trong 择 gợi bàn tay đang chọn.
习惯|xíguàn|Thói quen|我习惯早起。|Tôi quen dậy sớm.|习惯 có thể đứng ngay trước hành động quen làm.
坚持|jiānchí|Kiên trì|坚持练习就会进步。|Kiên trì luyện tập thì sẽ tiến bộ.|Giữ đều thanh một rồi nhấc giọng ở thanh hai.
目标|mùbiāo|Mục tiêu|我们有共同的目标。|Chúng tôi có mục tiêu chung.|目 là mắt, 标 là mốc để nhìn tới.
影响|yǐngxiǎng|Ảnh hưởng|天气影响了比赛。|Thời tiết đã ảnh hưởng đến trận đấu.|Luyện biến điệu khi hai thanh ba liền nhau.
趋势|qūshì|Xu hướng|这种趋势正在改变。|Xu hướng này đang thay đổi.|正在 báo hiệu việc đang diễn ra.
效率|xiàolǜ|Hiệu suất|我们需要提高效率。|Chúng ta cần nâng cao hiệu suất.|Ghi nhớ cả cụm 提高效率.
价值|jiàzhí|Giá trị|这本书很有价值。|Cuốn sách này rất có giá trị.|有价值 diễn tả có giá trị.
谨慎|jǐnshèn|Thận trọng|做决定时要谨慎。|Cần thận trọng khi quyết định.|时 đi sau cụm hành động để chỉ thời điểm.
突破|tūpò|Đột phá|研究取得了突破。|Nghiên cứu đã đạt bước đột phá.|Ghép 取得 với thành tựu.
协调|xiétiáo|Điều phối|她负责协调工作。|Cô ấy phụ trách điều phối công việc.|Cả hai âm đều đi lên.
斟酌|zhēnzhuó|Cân nhắc kỹ|措辞还需反复斟酌。|Cách dùng từ còn cần cân nhắc kỹ.|Hình dung việc đong từng chữ.
洞悉|dòngxī|Thấu suốt|他能够洞悉市场变化。|Anh ấy có thể hiểu thấu biến động thị trường.|悉 gợi biết tường tận.
权衡|quánhéng|Cân nhắc lợi hại|权衡利弊后再做决定。|Hãy cân nhắc lợi hại rồi quyết định.|Nhớ cụm bốn chữ 权衡利弊.`,
  en: `book|/bʊk/|Sách|I read a book every day.|Tôi đọc một cuốn sách mỗi ngày.|Âm /ʊ/ ngắn như trong look.
friend|/frend/|Người bạn|This is my friend.|Đây là bạn tôi.|Cặp ie phát âm như e trong pen.
cat|/kæt/|Con mèo|The cat is asleep.|Con mèo đang ngủ.|Hạ hàm khi đọc /æ/.
journey|/ˈdʒɜːni/|Hành trình|How was your journey?|Chuyến đi của bạn thế nào?|Nhấn âm đầu, nhẹ âm cuối.
weather|/ˈweðə/|Thời tiết|The weather is warm.|Trời ấm.|Th trong từ này có rung thanh quản.
invite|/ɪnˈvaɪt/|Mời|I will invite her to dinner.|Tôi sẽ mời cô ấy ăn tối.|Nhấn âm thứ hai khi dùng làm động từ.
improve|/ɪmˈpruːv/|Cải thiện|Practice improves fluency.|Luyện tập cải thiện độ lưu loát.|Kéo dài nguyên âm ở âm tiết sau.
advice|/ədˈvaɪs/|Lời khuyên|I need some advice.|Tôi cần lời khuyên.|Dùng some hoặc a piece of với advice.
achieve|/əˈtʃiːv/|Đạt được|We achieved our goal.|Chúng tôi đạt được mục tiêu.|Nhớ cụm achieve a goal.
evidence|/ˈevɪdəns/|Bằng chứng|The evidence supports this view.|Bằng chứng ủng hộ quan điểm này.|Evidence thường không đếm được.
approach|/əˈprəʊtʃ/|Cách tiếp cận|We need a new approach.|Chúng ta cần cách tiếp cận mới.|Ghép approach với to khi nêu vấn đề.
reliable|/rɪˈlaɪəbl/|Đáng tin cậy|Is this source reliable?|Nguồn này có đáng tin không?|Liên hệ động từ rely on.
insight|/ˈɪnsaɪt/|Sự thấu hiểu|The study offers insight into memory.|Nghiên cứu giúp hiểu sâu về trí nhớ.|In và sight gợi nhìn vào bên trong.
sustain|/səˈsteɪn/|Duy trì|Can we sustain this growth?|Ta có thể duy trì đà tăng này không?|Nhớ cụm sustain growth.
ambiguous|/æmˈbɪɡjuəs/|Mơ hồ|The wording was ambiguous.|Cách diễn đạt còn mơ hồ.|Tiền tố ambi gợi hai hướng hiểu.
nuance|/ˈnjuːɑːns/|Sắc thái|The translation lost a subtle nuance.|Bản dịch mất đi một sắc thái tinh tế.|Học cùng tính từ subtle.
scrutiny|/ˈskruːtəni/|Sự xem xét kỹ|The policy came under scrutiny.|Chính sách bị xem xét kỹ lưỡng.|Nhớ cụm under scrutiny.
plausible|/ˈplɔːzəbl/|Có vẻ hợp lý|That is a plausible explanation.|Đó là lời giải thích có vẻ hợp lý.|Plausible vẫn để ngỏ khả năng sai.
fluctuate|/ˈflʌktʃueɪt/|Dao động|Prices fluctuate throughout the year.|Giá cả dao động quanh năm.|Hình dung đường biểu đồ lên xuống.
proportion|/prəˈpɔːʃən/|Tỷ lệ|A large proportion chose rail.|Một tỷ lệ lớn chọn tàu hỏa.|Dùng a proportion of khi nêu nhóm.
decline|/dɪˈklaɪn/|Sự suy giảm|There was a steady decline in sales.|Doanh số giảm đều.|Dùng in để nêu chỉ số giảm.
invoice|/ˈɪnvɔɪs/|Hóa đơn|Please send the invoice by Friday.|Vui lòng gửi hóa đơn chậm nhất vào thứ Sáu.|By chỉ hạn cuối.
schedule|/ˈʃedjuːl/|Lịch trình|We are ahead of schedule.|Chúng tôi đang vượt tiến độ.|So sánh ahead of với behind schedule.
refund|/ˈriːfʌnd/|Khoản hoàn tiền|You can request a refund.|Bạn có thể yêu cầu hoàn tiền.|Danh từ nhấn âm đầu.`,
  vi: `xin chào|xin • chào|Lời chào|Xin chào các bạn!|Lời chào dành cho nhiều người.|Hạ giọng nhẹ ở tiếng chào.
nhà|nhà · huyền|Nơi ở|Đây là nhà tôi.|Giới thiệu nơi mình ở.|Ghép nhà với cửa để nhớ.
bạn|bạn · nặng|Người thân quen|Bạn tôi tên An.|Giới thiệu tên một người bạn.|Âm nặng ngắn, thấp.
bữa sáng|bữa • sáng|Bữa ăn đầu ngày|Bữa sáng có bánh mì.|Buổi sáng ăn bánh mì.|Nhớ dấu ngã trong bữa.
đường phố|đường • phố|Lối đi trong đô thị|Đường phố đông vui.|Phố có nhiều người qua lại.|Phân biệt dấu huyền và sắc.
thăm hỏi|thăm • hỏi|Hỏi han tình hình|Tôi đến thăm hỏi ông bà.|Tôi đến hỏi thăm sức khỏe ông bà.|Hỏi mang thanh hỏi.
quê hương|quê • hương|Nơi mình gắn bó từ nhỏ|Tôi nhớ quê hương.|Tôi nhớ nơi mình lớn lên.|Nhớ cụm quê hương đất nước.
hải đảo|hải • đảo|Đảo ngoài biển|Hải đảo đón nắng sớm.|Nắng mai chiếu trên đảo.|Cả hai tiếng đều có thanh hỏi.
gìn giữ|gìn • giữ|Bảo vệ, giữ lại|Ta cùng gìn giữ tiếng Việt.|Mọi người cùng bảo tồn tiếng Việt.|Giữ dùng dấu ngã.
kiên trì|kiên • trì|Bền lòng|Nhờ kiên trì, cô ấy đã tiến bộ.|Cô tiến bộ vì không bỏ cuộc.|Nhờ nêu nguyên nhân cho kết quả tốt.
trách nhiệm|trách • nhiệm|Việc mình phải làm|Ai cũng có trách nhiệm với cộng đồng.|Mỗi người đều có bổn phận chung.|Đi kèm với khi nêu đối tượng.
gắn kết|gắn • kết|Tạo quan hệ gần gũi|Âm nhạc gắn kết mọi người.|Âm nhạc giúp mọi người gần nhau.|Cả hai âm đều có dấu sắc.
bền vững|bền • vững|Ổn định lâu dài|Cần phát triển bền vững.|Sự phát triển cần tính đến tương lai.|Vững viết với thanh ngã.
giao thoa|giao • thoa|Gặp gỡ, tác động lẫn nhau|Đây là nơi giao thoa văn hóa.|Nhiều nền văn hóa gặp nhau ở đây.|Liên tưởng hai làn sóng gặp nhau.
đa dạng|đa • dạng|Nhiều hình thức|Hệ sinh thái ở đây rất đa dạng.|Có nhiều loài cùng sinh sống.|Đa có nghĩa là nhiều.
hàm súc|hàm • súc|Ít lời, nhiều ý|Câu thơ ngắn mà hàm súc.|Câu thơ ngắn chứa nhiều tầng nghĩa.|Mà gợi ý tương phản.
chiêm nghiệm|chiêm • nghiệm|Suy ngẫm từ trải nghiệm|Ông chiêm nghiệm về đời người.|Ông suy ngẫm sâu về cuộc sống.|Phân biệt chiêm nghiệm với thử nghiệm.
tinh tế|tinh • tế|Nhạy bén với chi tiết|Cách ứng xử ấy thật tinh tế.|Người đó hiểu cả những điều khó nhận ra.|Nhớ cặp từ tinh tế và tế nhị.`,
};
export const lexicon = (key: Lang) =>
  raw[key].split("\n").map((line) => {
    const [word, sound, meaning, example, translation, hint] = line.split("|");
    return { word, sound, meaning, example, translation, hint };
  });
export type Word = ReturnType<typeof lexicon>[number];
