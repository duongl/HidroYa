# HidroYa

Ứng dụng Next.js và TypeScript cho người học tiếng Nhật, Trung, Anh và Việt. Học thử không cần tài khoản. Giao diện dùng Montserrat từ BenLuc Review và font hệ thống cho chữ Nhật, Trung. Tệp giấy phép ở [public/Montserrat-OFL.txt](public/Montserrat-OFL.txt).

## Khám phá HidroYa

[Học thử trên website](https://hidroya.vercel.app) · [Thư viện 208 ảnh](assets/pr/README.md) · [Gợi ý bài đăng Facebook](assets/pr/bai-dang.txt)

| [Tiếng Nhật](assets/pr/nhat/README.md) | [Tiếng Trung](assets/pr/trung/README.md) |
| --- | --- |
| ![Học tiếng Nhật](assets/pr/nhat/05-trang-chu.jpg) | ![Học tiếng Trung](assets/pr/trung/05-trang-chu.jpg) |
| **[Tiếng Anh](assets/pr/anh/README.md)** | **[Tiếng Việt](assets/pr/viet/README.md)** |
| ![Học tiếng Anh](assets/pr/anh/05-trang-chu.jpg) | ![Học tiếng Việt](assets/pr/viet/05-trang-chu.jpg) |

| Khẩu hình 3D khi đọc kana | Luồng hơi khi đọc vận mẫu Pinyin |
| --- | --- |
| ![Mặt cắt 3D](assets/pr/nhat/30-mo-hinh-3d.jpg) | ![Nét vẽ 2D](assets/pr/trung/33-van-mau.jpg) |

<details>
<summary>Xem bốn ảnh chụp gốc của chủ dự án</summary>

![Nhật](assets/pr/anh-goc/01-tieng-nhat.png)
![Trung](assets/pr/anh-goc/02-tieng-trung.png)
![Anh](assets/pr/anh-goc/03-tieng-anh.png)
![Việt](assets/pr/anh-goc/04-tieng-viet.png)

</details>

## Chạy trên máy

Dùng Node.js 24 và npm. Tại thư mục dự án, chạy `npm ci`, sau đó `npm run dev` và mở [localhost](http://localhost:3000). Khi phụ thuộc đã được cài, có thể bỏ qua bước đầu. Chạy `npm run build` rồi `npm start` để xem bản production.

- Trong 26 nhóm học, mỗi nhóm có 3 mục từ, ví dụ, lời giải thích và bài tập 4 kỹ năng. Các nhóm IELTS, TOEIC là hướng luyện thi riêng. HSK 7–9 dùng chung một nhóm. Cấp độ do HidroYa gợi ý, chưa kiểm định từng từ theo danh mục thi.
- Đổi ngôn ngữ bằng bộ chọn trên đầu trang. Chọn **Luyện phát âm** ngay trên trang chủ hoặc qua **Ôn luyện** để mở bảng âm, khẩu hình 3D hoặc 2D và video.
- Khi chưa đăng nhập, tiến độ, sổ tay và giọng đọc được lưu trên trình duyệt. Sau đăng nhập các mục này dùng dữ liệu tài khoản riêng trên Supabase. Bản ghi của học viên chỉ phát trên thiết bị. Mic cần localhost hoặc HTTPS. Chọn nút loa cạnh Luyện tập kỹ năng để nghe thử OmniVoice.
- **Tra từ nhanh** hiện tối đa bốn kết quả khi gõ từ, cách đọc hoặc nghĩa. Bấm biểu tượng dấu trang để lưu ngay hoặc chọn một dòng để xem chi tiết. Ngoài 78 từ trong bài, có 346 mục bổ sung từ bảng âm. Có thể tra thêm trên [Jisho](https://jisho.org/), [MDBG](https://www.mdbg.net/chinese/dictionary), [Cambridge](https://dictionary.cambridge.org/dictionary/english-vietnamese/) và [Wiktionary](https://vi.wiktionary.org/).
- **Từ vựng hôm nay** chọn ngẫu nhiên khi tải trang hoặc đổi cấp độ, tránh lặp lựa chọn ngẫu nhiên trước đó trong cùng nhóm. Chọn **Nghe thử giọng** để nghe mẫu hoặc đổi vùng tiếng Việt.
- Sau khi đăng nhập Google, mở **Cá nhân → Đã lưu** rồi chọn ngôn ngữ. Dùng nút **Nhập từ đã lưu trên máy** để chuyển sổ tay khách vào tài khoản đang mở. Các từ lưu khi đã đăng nhập tự đồng bộ với Supabase. Xem [quyền riêng tư](https://hidroya.vercel.app/quyen-rieng-tu).
- Ở tiếng Nhật, vào **Bổ sung → Tiếng Nhật học đường** từ trang chủ, Ôn luyện hoặc Lộ trình học. Bài “Gặp bạn ở trường” có bốn câu nghe, phần chọn nghĩa và hội thoại song ngữ. Điểm chỉ tính trong lượt ôn, độc lập với JLPT N5–N1. HidroYa tự soạn bài để học kèm [日本語大好き 1 · 愛學日本語](https://www.jlbooks.com.tw/book/book_more.asp?Booksid=1367), chưa đối chiếu nội dung từng trang sách.
- Nguồn luyện thi gồm [JLPT](https://samplequestions.jlpt.jp/e/index.cgi), [HSK](https://www.chinesetest.cn/), [IELTS](https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test), [TOEIC](https://www.ets.org/toeic/test-takers/prepare.html) và [đề mẫu tiếng Việt](https://vietnamesestudies.tdtu.edu.vn/danh-gia-nang-luc-tieng-viet/de-thi-mau).

## Tra từ, nghe và viết tay

- Trong **Tra từ nhanh** và **Từ điển** tiếng Trung, gõ `nǐ hǎo`, `nihao` hoặc `ni3hao3` để tìm 你好. Có thể thay ü bằng v hoặc u:. Kết quả ưu tiên cách đọc khớp thanh điệu, sau đó mở rộng sang các từ gần giống trong kho.
- Với cả bốn kỹ năng, chọn **Nghe từ**, **Nghe câu**, **Nghe chậm** hoặc **Nghe cụm từ khác**. Nút loa bên cạnh phương án phát từ tương ứng mà không chọn đáp án. Các bài và từ gợi ý dùng MP3 có sẵn. Cụm tự nhập ngoài kho dùng chức năng đọc của trình duyệt, phụ thuộc giọng được hỗ trợ trên máy.
- Chọn **Viết → Viết tay**. Viết rời từng chữ bằng ngón tay, bút cảm ứng hoặc chuột rồi chọn một trong năm gợi ý gần nhất. Khi viết tiếng Anh và tiếng Việt, viết chữ thường, thêm dấu và khoảng cách qua các nút. Nét bút được so khớp cục bộ theo hình, hướng và thứ tự, có thể nhận sai khi viết liền hoặc khác mẫu.
- Chọn **Thứ tự nét** trong bài Nhật hoặc Trung để xem mẫu cho từng chữ của đáp án. Chấm màu đánh dấu điểm bắt đầu. Bấm nút phát hoặc đi từng nét bằng hai mũi tên. Mẫu bao phủ từ trong bài, dùng [KanjiVG](https://kanjivg.tagaini.net/) và [Hanzi Writer Data](https://github.com/chanind/hanzi-writer-data). Xem [nguồn và giấy phép](public/strokes/nguon.txt).
- Trên điện thoại, năm mục điều hướng ở cạnh dưới. Tài khoản ở góc trên bên phải. Trong **Luyện phát âm**, vuốt trong bảng âm để tìm các hàng tiếp theo và giữ khẩu hình trong tầm mắt. Vuốt bên ngoài bảng để xem từ gợi ý, hướng dẫn và video.

| Viết tay tiếng Nhật | Thứ tự nét tiếng Trung |
| --- | --- |
| ![Luyện chữ Nhật](assets/pr/nhat/23-viet-viet-tay.jpg) | ![Luyện chữ Hán](assets/pr/trung/23-viet-viet-tay.jpg) |

## Hiệu ứng theo ngôn ngữ

Trang chủ có cánh anh đào rơi khi học tiếng Nhật, lá trúc khi học tiếng Trung, lá vàng khi học tiếng Anh và hoa mai xen hoa đào khi học tiếng Việt. Trong **Lộ trình học** và **Luyện phát âm**, mỗi ngôn ngữ có một cảnh chuyển động riêng gồm tàu Nhật, gia đình gấu trúc, xe buýt hai tầng London hoặc rồng bay.

Dùng nút **Tạm dừng hiệu ứng** ở góc ảnh trang chủ hoặc cạnh nút đóng cửa sổ để dừng cảnh trang trí. Chọn **Bật hiệu ứng** để tiếp tục. Nếu thiết bị bật chế độ giảm chuyển động, cảnh bắt đầu ở trạng thái tĩnh. Các nút này không dừng âm thanh hay bài tập.

## Luyện phát âm

- Dùng phím **← / →** hoặc hai nút cạnh tên âm để nghe âm trước hoặc sau trong cùng nhóm. Phím **↑ / ↓** chuyển hàng theo bảng đang hiển thị. Khi đến cuối bảng, bạn có thể đi vòng về đầu. Các ô trống được bỏ qua.
- Chọn một trong hai gợi ý ở dòng **Tra từ** để xem nghĩa tiếng Việt và tra thêm ở từ điển liên kết. Nhấn **Esc** hoặc **Quay lại luyện phát âm** để tiếp tục từ âm vừa chọn.

Chạm vào một ô để nghe và xem cách đặt môi, hàm, lưỡi. Dùng **Nghe chậm** để lặp lại. Có thể đổi cách xem ngay khi đang nghe mà vẫn giữ âm đã chọn. Trình duyệt ghi nhớ lựa chọn cho lần học sau.

- **Mô hình 3D** có hai góc nhìn. Chọn **Cắt nghiêng** để quan sát lưỡi so với răng và vòm miệng, hoặc **Chính diện** để xem độ mở và độ tròn của môi.
- **Nét vẽ 2D** hiển thị mặt cắt với lưỡi màu hồng. Các chấm xanh minh họa luồng hơi qua miệng hoặc mũi. Thử so sánh âm /b/ và /m/ trong tiếng Anh. Cả hai đều khép môi nhưng khi phát âm /m/, hơi đi qua mũi. Chọn **Ẩn chú thích** để nhìn rõ chuyển động, rồi **Hiện chú thích** để xem lại tên từng bộ phận. Trình duyệt thiếu WebGL 2 tự dùng chế độ này.

Hai chế độ minh họa âm đang học, không đồng bộ từng âm tiết của cả bản ghi. Khi thiết bị bật chế độ giảm chuyển động, cả hai giữ tư thế đầu.

- Tiếng Anh có 26 chữ hoa và thường. IPA dưới mỗi ô là tên chữ. Ví dụ, chữ A có tên /eɪ/, còn âm cần luyện trong *apple* là /æ/.
- Tiếng Việt có [29 chữ cái](https://learningvietnamese.edu.vn/wp-content/uploads/2026/09/Tieng-Viet-123-Student-book-Demo.pdf#page=5), 11 tổ hợp chữ và 6 thanh. Chọn giọng Bắc, Trung hoặc Nam trước khi nghe. Mô hình dùng chung cho ba vùng.
- Tiếng Trung dùng Pinyin với [21 thanh mẫu và 39 vận mẫu](https://www.tup.tsinghua.edu.cn/upload/books/yz/084825-01.pdf#page=19). Hai ký hiệu y và w ở cuối bảng thanh mẫu. Hai ô -i phân biệt âm trong zì và shì. Nhóm thanh điệu gồm bốn thanh chính và thanh nhẹ.
- Tiếng Nhật có 46 chữ cơ bản trong mỗi bảng Hiragana và Katakana. Bản đọc phát cả âm tiết. Mô hình tập trung vào nguyên âm hoặc âm mũi ん / ン.

## Dữ liệu và OmniVoice

[Hướng dẫn dựng giọng](voice/README.md) mô tả các bước huấn luyện, điều chỉnh độ dài, cân âm lượng và kiểm tra. Dùng Node 24. Khi thay đổi danh sách bài, chạy `node voice/manifest.mjs`, tạo âm thanh còn thiếu, nghe duyệt bản đã cân âm theo hướng dẫn rồi chạy `node database/build.mjs`. Cập nhật cấu trúc trong trình tạo trước khi tạo lại `database/schema.sql`. Tệp này chứa cả các bảng lẫn dữ liệu học, dùng được cho dự án mới và dự án có bảng profiles ban đầu.

API `/api/catalog` dùng PostgreSQL khi có DATABASE_URL và SQLite chỉ đọc khi chưa cấu hình. Nếu mất kết nối, giao diện có dữ liệu bài đóng gói dự phòng. Không lưu tài khoản trong SQLite. `/api/study` yêu cầu phiên đăng nhập và lưu tiến độ từng kỹ năng, số lần hoàn thành, từ đã lưu và lựa chọn giọng Việt. Không có dữ liệu mẫu của người dùng.

Khi cập nhật bản cũ, chạy toàn bộ [database/schema.sql](database/schema.sql) trước khi triển khai mã mới. Bốn dòng hội thoại giữ nguyên khóa, chuyển từ `course_id = 'ja-0'` sang `material_id = 'ja-textbook'`. Mỗi dòng chỉ thuộc một cấp độ hoặc một tài liệu. API trả riêng các câu này trong `supplement`.

## Kết nối riêng cho HidroYa

Để kiểm tra dự án đã cài đặt, mở **Database → Schema Visualizer** trong Supabase rồi đổi **schema public** thành **hidroya**. Ứng dụng dùng 16 bảng trong schema riêng này. Schema `public` có thể trống. SQL Editor mở với trang soạn thảo trống cũng không cho biết dữ liệu đã được tạo hay chưa.

Có thể chạy truy vấn chỉ đọc sau trong SQL Editor để xem các bảng.

```sql
select tablename, rowsecurity
from pg_tables
where schemaname = 'hidroya'
order by tablename;
```

[Tệp mẫu OAuth](google-oauth.example.json) chỉ mô tả cấu trúc và địa chỉ chuyển hướng. Lưu tệp thật ngoài thư mục dự án. Ứng dụng đọc thông tin đăng nhập từ biến môi trường, không đọc khóa từ tệp mẫu.

### Thiết lập dự án mới

1. Tạo tổ chức và dự án HidroYa ở [Supabase](https://supabase.com/dashboard/organizations). Trong SQL Editor của **dự án mới**, sao chép toàn bộ [database/schema.sql](database/schema.sql) và chạy. Đây là tệp cập nhật tích lũy. Mỗi thay đổi cơ sở dữ liệu phải được thêm vào chính tệp này và chạy lại được trên dữ liệu cũ.
2. Sao chép `.env.example` thành `.env.local`. Điền `DATABASE_URL` bằng chuỗi PostgreSQL của pooler trong mục Connect. Dùng tài khoản chủ bảng trên server. Mã kết nối xác minh chứng thư TLS. Nếu cần, thêm CA PEM của dự án vào `DATABASE_CA` với các dấu xuống dòng dạng `\n`.
3. Tạo hai giá trị độc lập cho `SESSION_SECRET` và `PROFILE_KEY`. Chạy lệnh dưới đây **hai lần** và lưu mỗi kết quả trong kho bí mật. Giữ bản sao an toàn của PROFILE_KEY vì thay khóa khi chưa chuyển dữ liệu sẽ khiến hồ sơ cũ không đọc được.
4. Dùng [Google Cloud](https://console.cloud.google.com/auth/clients) tạo OAuth Client loại Web application cho HidroYa. Khai báo redirect URI là `http://localhost:3000/api/auth/google/callback` khi chạy tại máy và `https://TEN-MIEN/api/auth/google/callback` trên production. Điền `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` và `APP_ORIGIN` đúng giao thức, tên miền và cổng. APP_ORIGIN không bao gồm đường dẫn callback. Nếu ứng dụng Google ở trạng thái thử nghiệm, thêm tài khoản thử vào danh sách được phép.
5. Khởi động lại ứng dụng. Đăng nhập, lưu hồ sơ thử với dữ liệu giả, tải lại và đăng xuất. Kiểm tra tài khoản thứ hai không thấy hồ sơ đầu. Kiểm tra lại thông báo quyền riêng tư, chính sách lưu giữ và xóa dữ liệu trước khi thu thập thông tin thật như căn cước.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

HidroYa dùng Google OAuth trực tiếp, PKCE, xác minh ID token và cookie HttpOnly có hạn 7 ngày. Máy chủ truy cập PostgreSQL của Supabase bằng pg. Hồ sơ được mã hóa AES-256-GCM với mã chủ sở hữu làm dữ liệu xác thực. Bảng nằm ở schema riêng, bật RLS, thu hồi quyền client. Ảnh đại diện được thu nhỏ trước khi gửi. Không đưa khóa vào biến NEXT_PUBLIC, Git hoặc mã trình duyệt.

## Phát hành

Áp dụng cho **mọi lần cập nhật**, kể cả ảnh và tài liệu. Codex thực hiện tuần tự trong phiên làm việc, tự commit và push sau khi kiểm tra thành công.

1. Chạy `npm run db:build` để tạo lại [SQL tích lũy](database/schema.sql) và SQLite. Chỉnh cấu trúc và dữ liệu nguồn trong [trình tạo](database/build.mjs). Nếu tệp tạo ra giống bản cũ, giữ nguyên nội dung. Không chèn mốc thời gian để tạo khác biệt.
2. Kiểm tra thay đổi SQL, chạy `npm run db:check` rồi các kiểm tra bên dưới. Lệnh kiểm tra chạy SQL hai lần trong một giao dịch và hoàn tác. Bản SQL phải tương thích với website đang chạy, giữ nguyên hồ sơ, sổ tay, tiến độ và giọng đọc.
3. Chạy `npm run db:sync` để đồng bộ lên Supabase HidroYa trước khi phát hành mã phụ thuộc vào bảng mới. Cả hai lệnh chỉ dùng cấu hình máy chủ trong `.env.vercel.local` của HidroYa, kiểm tra dự án đích, RLS và lần chạy thứ hai. Dừng khi có lỗi. Không dùng cấu hình của BenLuc Review.
4. Kiểm tra bốn chủ đề và màn hình máy tính, máy tính bảng, điện thoại. Cập nhật ảnh liên quan trong `assets/pr`. Soát `git status`, chỉ thêm các tệp thuộc thay đổi, chạy `git diff --cached --check`, tự commit rồi `git push origin main` trên nhánh phát hành. Giữ [kho GitHub](https://github.com/duongl/HidroYa) ở chế độ riêng tư. Tuyệt đối không commit tệp môi trường, JSON OAuth, bản sao lưu hay thông tin người học.
5. [Vercel](https://vercel.com/duongls-projects/hidroya/deployments) tự triển khai nhánh main. Chờ bản tương ứng sẵn sàng, kiểm tra lại [trang công khai](https://hidroya.vercel.app), đăng nhập, API và âm thanh trên tên miền thật. Xác nhận `/api/catalog` trả về nguồn `postgres`.

## Kiểm tra

```powershell
npm run db:build
npm run db:check
npm run check
node tests/content.mjs
node tests/profile.mjs
node tests/catalog.mjs
npm run build
```

Khi máy chủ đang chạy, dùng `node tests/http.mjs http://localhost:3000` và `node tests/catalog.mjs http://localhost:3000`. Thay địa chỉ bằng `https://hidroya.vercel.app` để kiểm tra bản phát hành. Kiểm thử hồ sơ sử dụng bộ nhớ giả lập, không gọi Google hoặc truy vấn tài khoản Supabase thật.
