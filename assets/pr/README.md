# Thư viện ảnh HidroYa

Mở từng album để xem trang chủ trên máy tính và điện thoại, menu, lộ trình, tài liệu, từ điển, sổ tay, các bài tập và bảng phát âm. Tên tệp bắt đầu bằng số để dễ so sánh cùng một thao tác giữa bốn ngôn ngữ.

| [Tiếng Nhật · 65 ảnh](nhat/README.md) | [Tiếng Trung · 57 ảnh](trung/README.md) | [Tiếng Anh · 56 ảnh](anh/README.md) | [Tiếng Việt · 58 ảnh](viet/README.md) |
| --- | --- | --- | --- |
| ![Nhật](nhat/01-bia.jpg) | ![Trung](trung/01-bia.jpg) | ![Anh](anh/01-bia.jpg) | ![Việt](viet/01-bia.jpg) |

## Chọn ảnh đăng Facebook

- **Bài đăng dọc** dùng bốn tệp `01-bia.jpg` ở kích thước 1080 × 1350. Có thể mở đầu bằng ngôn ngữ bạn đang học rồi thêm một ảnh bài tập và một ảnh sổ tay.
- **Story** dùng `02-story.jpg` ở kích thước 1080 × 1920. Đặt liên kết [HidroYa](https://hidroya.vercel.app) ở vùng trống để giữ rõ nút học.
- **Ảnh ngang** dùng `05-trang-chu.jpg`. Bốn [ảnh gốc](anh-goc/) giữ nguyên giao diện trước khi đổi tên nút nghe thử.
- **Nội dung** có sẵn trong [bài đăng gợi ý](bai-dang.txt). Kiểm tra ảnh và liên kết trước khi đăng.

| [Nghe hội thoại ở trường](nhat/26-hoi-thoai.jpg) | [Tra từ trong lúc gõ](trung/18-tra-nhanh.jpg) |
| --- | --- |
| ![Tiếng Nhật học đường](nhat/26-hoi-thoai.jpg) | ![Tra từ tiếng Trung](trung/18-tra-nhanh.jpg) |
| **[Luyện nói và nghe lại](anh/21-noi-phat-lai.jpg)** | **[Nghe giọng miền Nam](viet/13-giong-nam.jpg)** |
| ![Luyện nói tiếng Anh](anh/21-noi-phat-lai.jpg) | ![Chọn giọng tiếng Việt](viet/13-giong-nam.jpg) |

## Tính năng mới

[Tiếng Nhật học đường](nhat/25-hoc-duong.jpg) · [Chữa bài đặt câu](nhat/62-bai-tap-sach.jpg) · [Bài nghe trên điện thoại](nhat/65-nghe-sach-mobile.jpg)

[Tên và ảnh đại diện trên máy tính](minh-hoa/07-ten-va-anh.jpg) · [Tên và ảnh đại diện trên điện thoại](minh-hoa/08-ten-va-anh-mobile.jpg)

| [Tài khoản trên điện thoại](minh-hoa/03-ca-nhan-mobile.jpg) | [Chỉnh sửa hồ sơ](minh-hoa/04-chinh-sua.jpg) | [Quản trị trên điện thoại](minh-hoa/06-quan-tri-mobile.jpg) |
| --- | --- | --- |
| ![Cá nhân](minh-hoa/03-ca-nhan-mobile.jpg) | ![Chỉnh sửa](minh-hoa/04-chinh-sua.jpg) | ![Quản trị](minh-hoa/06-quan-tri-mobile.jpg) |

[Quản lý tài khoản trên máy tính](minh-hoa/05-quan-tri.jpg) · [Bắt đầu học](trung/51-chon-cap.jpg) · [Chọn kỹ năng](anh/52-chon-ky-nang.jpg) · [Tra Pinyin](trung/53-tra-sql.jpg) · [Quay lại bài nói](viet/54-quay-lai.jpg) · [Chấm giọng](anh/55-cham-giong.jpg) · [Ôn theo chủ đề](nhat/56-on-tu.jpg) · [Kiểm tra nghĩa](viet/57-kiem-tra-tu.jpg)

## Phạm vi

230 ảnh chụp giao diện [HidroYa](https://hidroya.vercel.app) trong phiên khách, bao gồm các nhóm từ vựng của 26 cấp độ và hướng luyện thi. Các bài tập dùng lượt học mẫu. Mic dùng tín hiệu thử của Chrome. Các ảnh chấm giọng dùng âm thanh mẫu trong bài đưa qua Whisper trên máy. Điểm chỉ minh họa kết quả nhận diện. Phần video chỉ chụp giao diện HidroYa. [Trang quyền riêng tư](nhat/50-quyen-rieng-tu.jpg) dùng chung cho bốn ngôn ngữ.

Các ảnh [tài khoản](minh-hoa/01-tai-khoan.jpg) và [sổ tay sau khi nhập](minh-hoa/02-so-tay.jpg) dùng hồ sơ giả lập trong trình duyệt. Không có thông tin cá nhân, màn hình chọn tài khoản Google hay nội dung riêng của học viên. Cộng thêm bốn ảnh PNG gốc, thư viện có 248 ảnh.

## Chụp lại

Cài Python, Chrome và thư viện Playwright. Từ thư mục gốc của dự án, chạy lệnh sau để chụp lại toàn bộ bộ ảnh và tạo lại mục lục từng ngôn ngữ.

```powershell
python -m pip install playwright
python scripts/capture_pr.py
python scripts/capture_speech.py https://hidroya.vercel.app
```

Thêm `--lang ja`, `--lang zh`, `--lang en`, `--lang vi` hoặc `--lang demo` để chụp riêng một nhóm. Dùng `--local` khi kiểm tra bản dựng ở cổng 3000. Tệp cùng tên được ghi lại. Luôn kiểm tra ảnh trước khi commit.
