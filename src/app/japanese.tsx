import { chat } from "@/voices";
import { Volume2 } from "lucide-react";
import { listen } from "./player";
export function Dialogue() {
  return (
    <details className="dialogue">
      <summary>Hội thoại · Gặp bạn ở trường</summary>
      {chat.map(([line, vi], i) => (
        <div key={line}>
          <div className="row">
            <b>{i % 2 ? "B" : "A"}</b>
            <span lang="ja">{line}</span>
            <button
              className="round accent"
              aria-label="Nghe câu"
              onClick={() => listen(line, "ja-JP")}
            >
              <Volume2 size={18} />
            </button>
          </div>
          <small>{vi}</small>
        </div>
      ))}
      <p>
        Thêm か sau です để hỏi lịch sự. Thử thay 日本語 bằng 英語 để nói về
        sách tiếng Anh.
      </p>
    </details>
  );
}
