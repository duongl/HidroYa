import { ArrowLeft, ShieldCheck } from "lucide-react";

export const metadata = { title: "Quyền riêng tư · HidroYa" };

export default function Privacy() {
  return (
    <main className="site privacy">
      <article>
        <a className="link" href="/">
          <ArrowLeft size={17} /> Trở về HidroYa
        </a>
        <h1>
          <ShieldCheck aria-hidden size={34} /> Quyền riêng tư
        </h1>
        <p>
          Bạn có thể học trên HidroYa mà không cần đăng nhập. Khi học thử, trình
          duyệt lưu lựa chọn ngôn ngữ, cấp độ, giọng đọc, từ đã lưu và tiến độ
          trên thiết bị này. Bạn có thể xóa chúng bằng cách xóa dữ liệu trang
          trong trình duyệt.
        </p>
        <h2>Đăng nhập bằng Google</h2>
        <p>
          HidroYa yêu cầu quyền xác nhận danh tính và xem hồ sơ cơ bản. Ứng dụng
          dùng mã tài khoản Google để tạo mã chủ sở hữu bằng hàm băm và dùng tên
          hiển thị để khởi tạo hồ sơ. Khi bạn chưa đặt ảnh riêng, HidroYa có thể
          hiển thị ảnh Google từ phiên đăng nhập. Bạn có thể gỡ ảnh trong phần
          Chỉnh sửa. HidroYa không yêu cầu quyền đọc Gmail, Drive hay danh bạ.
          Cookie phiên đăng nhập có thời hạn tối đa bảy ngày.
        </p>
        <h2>Sổ tay và hồ sơ</h2>
        <p>
          Đăng nhập giúp đồng bộ từ đã lưu, tiến độ học và giọng tiếng Việt. Các
          từ đã lưu khi học thử được nhập vào tài khoản khi bạn chọn nhập. Các
          trường thông tin cá nhân và ảnh đại diện đều có thể bỏ trống. Hồ sơ
          được mã hóa trước khi lưu. Hệ thống lưu câu hiện tại, đáp án viết,
          điểm khớp gần nhất và các bài đã hoàn thành. Quản trị viên có thể xem
          tên, bài đã học, tiến độ và khóa truy cập tài khoản. Bạn có thể chọn
          Học lại từ đầu để xóa tiến độ từng bài.
        </p>
        <h2>Luyện nói và tra cứu</h2>
        <p>
          Bản ghi và lời nhận diện chỉ nằm trong bộ nhớ của trình duyệt khi
          luyện câu đó. Ghi lại, chuyển câu hoặc đóng bài sẽ bỏ bản ghi. Khi bấm
          Chấm giọng, trình duyệt tải thư viện và mô hình Whisper từ jsDelivr và
          Hugging Face để xử lý ngay trên máy. Từ khóa tra cứu được gửi đến máy
          chủ để tìm trong từ điển.
        </p>
        <h2>Viết tay và nghe cụm từ</h2>
        <p>
          Nét viết được so khớp trong trình duyệt và không gửi lên máy chủ. Khi
          bạn yêu cầu đọc văn bản ngoài kho âm thanh, trình duyệt có thể dùng
          dịch vụ giọng nói trực tuyến của thiết bị. Tránh nhập nội dung riêng
          tư.
        </p>
        <h2>Nơi xử lý dữ liệu</h2>
        <p>
          Google xác thực tài khoản, Vercel vận hành website và Supabase lưu dữ
          liệu học cùng hồ sơ. HidroYa dùng dữ liệu Google để cung cấp tài khoản
          học tập, không bán dữ liệu hoặc dùng dữ liệu đó để nhắm quảng cáo. Khi
          bạn mở video hay liên kết từ điển, dịch vụ bên ngoài áp dụng chính
          sách riêng.
        </p>
        <h2>Quản lý và xóa dữ liệu</h2>
        <p>
          Bỏ lưu từng từ trong Sổ tay. Trong mục Cá nhân, bạn có thể sửa hoặc
          xóa nội dung hồ sơ rồi lưu và đăng xuất. Bạn có thể{" "}
          <a href="https://myaccount.google.com/connections">
            ngắt kết nối Google
          </a>
          . Thao tác này không tự xóa dữ liệu đã lưu tại HidroYa. Để yêu cầu xóa
          toàn bộ tài khoản và tiến độ, hãy liên hệ địa chỉ hỗ trợ của HidroYa
          trên màn hình đồng ý của Google. Dữ liệu tài khoản được lưu cho đến
          khi bạn xóa thông tin hoặc yêu cầu xóa tài khoản.
        </p>
      </article>
    </main>
  );
}
