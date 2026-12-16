# HidroYa

- Giữ giao diện và tài liệu hướng dẫn bằng tiếng Việt. Kiểm tra bốn chủ đề và các cỡ màn hình khi thay đổi giao diện.
- Khi thay đổi cơ sở dữ liệu, luôn cập nhật toàn bộ database/schema.sql trong cùng thay đổi. Tệp này phải chạy lại được trên Supabase SQL Editor mà không xóa dữ liệu cũ.
- Giữ cấu hình đăng nhập và dữ liệu hồ sơ tách biệt khỏi BenLuc Review. Không đưa bí mật, dữ liệu cá nhân thật hoặc bản sao lưu riêng tư vào Git.
- Trước khi phát hành, chạy các kiểm tra trong README.md.
- Mỗi lần cập nhật, kể cả tài liệu và ảnh, tạo lại SQL và SQLite, kiểm tra rồi đồng bộ Supabase HidroYa theo mục Phát hành trong README.md. Tự commit các thay đổi liên quan, push lên GitHub và kiểm tra bản production trên Vercel. Không tạo thay đổi SQL giả nếu kết quả tạo lại giống hệt.
- Khi giao diện thay đổi, chụp lại các màn hình liên quan trong assets/pr và kiểm tra liên kết ảnh trong README. Chỉ dùng phiên khách hoặc dữ liệu minh họa không có thông tin cá nhân.
