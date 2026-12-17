import localFont from "next/font/local";
import "./style.css";
import "./dashboard.css";
const font = localFont({
  src: [
    { path: "./fonts/Montserrat-Medium.woff2", weight: "500" },
    { path: "./fonts/Montserrat-SemiBold.woff2", weight: "600" },
    { path: "./fonts/Montserrat-Bold.woff2", weight: "700" },
    { path: "./fonts/Montserrat-ExtraBold.woff2", weight: "800" },
  ],
  fallback: ["Segoe UI", "Arial", "sans-serif"],
});
export const metadata = {
  title: "HidroYa • Học ngoại ngữ mỗi ngày",
  description:
    "Luyện nghe, nói, đọc, viết tiếng Nhật, Trung, Anh và Việt. Tra từ, học phát âm và ôn tập theo trình độ.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className={font.className}>{children}</body>
    </html>
  );
}
