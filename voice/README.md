# Giọng đọc HidroYa

Nút loa phát MP3 được dựng trước bằng [OmniVoice](https://github.com/k2-fsa/OmniVoice). Trình duyệt dùng cùng bộ âm thanh trên mọi máy. Khi nghe chậm, trình phát giảm tốc độ và giữ cao độ. Kho MP3 gồm từ, câu trong bài học và từ gợi ý của bảng âm. Văn bản tự nhập ngoài kho dùng chức năng đọc của trình duyệt. Không có API gửi văn bản tự do đến GPU.

## Nguồn và giới hạn

- Mô hình nền [k2-fsa/OmniVoice](https://huggingface.co/k2-fsa/OmniVoice) dùng bản lưu cục bộ. Bản thử nghiệm dùng PyTorch 2.6.0+cu124, Python 3.12, Transformers 5.27.1 và GPU RTX 4050 Laptop 6 GB. Tắt Hub Kernels trên Windows để tránh lỗi Triton. Mã chỉ cần môi trường Python đã cài OmniVoice và bộ trọng số chung.
- Giọng Nhật, Hoa phổ thông và Anh Anh được tạo từ văn bản bằng Voice Design. Không dùng tệp giọng, giọng nhân vật hay embedding của dự án video.
- Tiếng Việt dùng [VieNeu-TTS v3 Turbo](https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo) của pnnbao-ump, Apache-2.0, cài độc lập. `regional.py` kết hợp hai embedding mẫu cùng vùng và dùng mã âm tham chiếu của mẫu thứ nhất để tổng hợp một câu mới cho mỗi vùng. Các cặp mẫu được ghi trong mã. Không phân phối gói trọng số nền của VieNeu. Bản ghi âm người học không tham gia huấn luyện.
- Mỗi giọng có một câu mẫu tổng hợp khoảng 4–6 giây. `train.py` học hai ma trận hạng 4 cho mỗi phép chiếu Q và V trong bốn lớp cuối, dùng 24 bước học dự đoán token âm thanh bị che. Mỗi bộ có 81.920 tham số riêng. `models/` chứa mẫu đầu vào, nhật ký huấn luyện và trọng số. Khi dựng âm thanh, chương trình nạp cả trọng số riêng và câu mẫu. Các mẫu ngắn chưa đủ để đánh giá chuẩn phát âm hay tính đại diện của từng vùng. Cần người bản địa thẩm định trước khi coi là giọng chuẩn.
- Mẫu so sánh [Bắc, Trung, Nam](../public/HidroYa-Bac-Trung-Nam.mp3) phát cùng một câu theo thứ tự đó. Hiragana và katakana tương ứng dùng chung âm. を dùng âm お trong cách đọc trợ từ thông dụng.

## Dựng lại trên máy hiện tại

Chạy từ thư mục gốc HidroYa. Các mẫu và bộ trọng số hiện có đủ để dựng bài mới. Chỉ tạo lại mẫu và tinh chỉnh khi chủ động thay đổi giọng. Giữ bản sao đã duyệt trước khi thay đổi. Tệp MP3 đã có sẽ được giữ lại bởi render.py.

```powershell
$py = '..\Train Skill Youtube\tools\OmniVoice\.venv\Scripts\python.exe'
$env:USE_HUB_KERNELS = '0'
$env:HF_HUB_OFFLINE = '1'
$env:PYTHONUTF8 = '1'
$env:PYTHONDONTWRITEBYTECODE = '1'
node voice/manifest.mjs
& $py voice/render.py
python voice/pronunciation.py
# Nghe thử các tệp trong tmp/pronunciation/preview trước khi áp dụng.
python voice/pronunciation.py --apply
node database/build.mjs
& $py voice/check.py
node tests/catalog.mjs
```

Để thử từ đầu trong một bản sao tách biệt có thư mục models trống, chạy `python voice/regional.py` bằng Python hệ thống đã cài VieNeu. Tiếp theo chạy `& $py voice/train.py` trước bước dựng MP3. Nếu thay giọng cần tạo thư mục xuất âm thanh mới để tránh trộn hai bộ giọng.

## Độ dài và âm lượng

`pronunciation.py` chạy bằng Python hệ thống có NumPy và SoundFile (đã thử với 2.5.2 và 0.14.0). Lệnh này chỉ xử lý chữ, âm tiết và từ vựng riêng lẻ. Câu mẫu, hội thoại và giọng nghe thử giữ nhịp và âm lượng gốc.

Chương trình tìm đoạn hữu thanh ổn định để nối thêm từng chu kỳ sóng, tránh kéo dài tiếng bật, tiếng xát và khoảng lặng. Kana được kéo dài thêm tối đa 0,10 giây. Những mẫu có âm ngắn như ă, â hoặc kết thúc gọn như ếch, mạ được tăng ít hơn. Âm lượng đích khoảng −16,7 dBFS RMS trên phần có tiếng, với giới hạn đỉnh trước khi xuất MP3. Khi nghe duyệt, cần kiểm tra cả độ dài nguyên âm và thanh điệu.

Chạy thử để nghe các mẫu trong `tmp/pronunciation/preview`. Lệnh có `--apply` kiểm tra lại các tệp, lưu bản gốc trong `tmp/pronunciation/originals` rồi thay MP3 tại đường dẫn cũ. Đối chiếu mã băm nguồn trong `tmp/pronunciation/levels.json`. Các tệp đã có dấu xử lý trong trường ghi chú MP3 sẽ được bỏ qua ở lần chạy sau. Nếu dựng lại một mẫu bằng OmniVoice, chạy lại hai bước trên cho mẫu mới.

## Kiểm tra cách đọc

Các lệnh short.py, candidates.py và kana.py dùng để thử nhiều cách đọc các từ ngắn. Mã approved.py áp dụng lựa chọn đã nghe ở lần dựng đầu. Các lệnh này ghi đè âm thanh đã có. Kết quả khi chạy trên máy hoặc phiên bản khác có thể thay đổi. Cần nghe duyệt lại bản tạo mới, nhất là phụ âm đầu, trường âm, thanh điệu và tên riêng. Kiểm tra tín hiệu tự động không thay thế kiểm tra ngữ âm.

Để kiểm tra API và toàn bộ tệp do máy chủ cung cấp, chạy `node tests/catalog.mjs http://127.0.0.1:3107` khi ứng dụng đang mở trên cổng này.
