# Thư viện ảnh HidroYa

Mở từng album để xem trang chủ trên máy tính và điện thoại, menu, lộ trình, tài liệu, từ điển, sổ tay, các bài tập và bảng phát âm. Tên tệp bắt đầu bằng số để dễ so sánh cùng một thao tác giữa bốn ngôn ngữ.

| [Tiếng Nhật · 51 ảnh](nhat/README.md) | [Tiếng Trung · 49 ảnh](trung/README.md) | [Tiếng Anh · 48 ảnh](anh/README.md) | [Tiếng Việt · 50 ảnh](viet/README.md) |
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

## Phạm vi

198 ảnh chụp từ [website công khai](https://hidroya.vercel.app) trong phiên khách, bao gồm các nhóm từ vựng của 26 cấp độ và hướng luyện thi. Các bài tập dùng lượt học mẫu. Mic dùng tín hiệu thử của Chrome. Phần video chỉ chụp giao diện HidroYa. [Trang quyền riêng tư](nhat/50-quyen-rieng-tu.jpg) dùng chung cho bốn ngôn ngữ.

Hai ảnh [tài khoản](minh-hoa/01-tai-khoan.jpg) và [sổ tay sau khi nhập](minh-hoa/02-so-tay.jpg) dùng hồ sơ giả lập trong trình duyệt. Không có thông tin cá nhân, màn hình chọn tài khoản Google hay nội dung riêng của học viên. Cộng thêm bốn ảnh PNG gốc, thư viện có 204 ảnh.

## Chụp lại

Cài Python, Chrome và thư viện Playwright. Từ thư mục gốc của dự án, chạy lệnh sau để chụp lại toàn bộ bộ ảnh và tạo lại mục lục từng ngôn ngữ.

```powershell
python -m pip install playwright
python scripts/capture_pr.py
```

Thêm `--lang ja`, `--lang zh`, `--lang en`, `--lang vi` hoặc `--lang demo` để chụp riêng một nhóm. Dùng `--local` khi kiểm tra bản dựng ở cổng 3000. Tệp cùng tên được ghi lại. Luôn kiểm tra ảnh trước khi commit.
