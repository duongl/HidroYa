"""Chụp trang thật bằng Chrome trong phiên khách riêng. Chạy từ thư mục dự án."""
import argparse
import json
import math
import re
from pathlib import Path

from playwright.sync_api import sync_playwright

SITE = "https://hidroya.vercel.app"
ROOT = Path("assets/pr")
LANGS = {"ja": "nhat", "zh": "trung", "en": "anh", "vi": "viet"}
NAMES = {"ja": "Nhật", "zh": "Trung", "en": "Anh", "vi": "Việt"}
TABS = {"ja": ["hiragana", "katakana"], "zh": ["thanh-mau", "van-mau", "thanh-dieu"],
        "en": ["chu-cai"], "vi": ["chu-cai", "to-hop", "thanh-dieu"]}
SOUNDS = {"ja": [10, 5], "zh": [1, 12, 2], "en": [1], "vi": [8, 4, 4]}


def start(browser, base, code, scale=1.5):
    # Không sử dụng hồ sơ Chrome, cookie hoặc mic thật.
    page = browser.new_page(viewport={"width": 1360, "height": 800},
                            device_scale_factor=scale, locale="vi-VN",
                            permissions=["microphone"])
    page.set_default_timeout(10000)
    page.goto(base, wait_until="networkidle")
    page.locator(".select").click()
    page.locator(".choices button").nth(list(LANGS).index(code)).click()
    page.locator(".site." + code).wait_for()
    page.evaluate("document.fonts.ready")
    page.evaluate("Promise.all(Array.from(document.images, img=>img.decode()))")
    page.evaluate("""async () => {
        const scene = new Image();
        scene.src = getComputedStyle(document.querySelector('.scene')).backgroundImage.slice(5,-2);
        await scene.decode()
    }""")
    return page


def size(page, w, h):
    page.set_viewport_size({"width": w, "height": h})
    page.evaluate("window.scrollTo({top:0,behavior:'instant'})")


def shot(page, path, full=False):
    page.mouse.move(1, 1)
    # Cố định thời điểm chuyển động để tàu, gấu trúc, xe và rồng nằm giữa cảnh.
    page.evaluate("""async () => {
        await document.fonts.ready;
        for (const a of document.getAnimations()) {
            if (a.effect.getTiming().iterations === Infinity) {
                a.pause(); a.currentTime = a.animationName==='crossing' ? 0 : 1200
            }
        }
        await new Promise(resolve => requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    }""")
    page.wait_for_timeout(200)
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), path
    assert page.locator('dialog').evaluate_all("ds=>ds.every(e=>e.scrollWidth<=e.clientWidth+1)"), path
    path.parent.mkdir(parents=True, exist_ok=True)
    image = page.screenshot(type="jpeg", quality=94, full_page=full, caret="hide")
    temp = path.with_suffix(".part")
    temp.write_bytes(image)
    temp.replace(path)


def school_pages(p, add):
    el = p.locator
    def unit(number):
        el(".school-menu .list").nth(number-2).click()
        el(".school-unit").wait_for()

    def tab(name):
        el(".school-tabs").get_by_text(name, exact=True).click()

    def snap(file, label):
        el("dialog").evaluate("d => d.scrollTop=0")
        add(file, label)

    size(p, 1440, 1080)
    unit(2)
    el(".school-card summary").first.click()
    snap("60-tu-vung-sach", "Từ vựng và ví dụ")
    tab("Ngữ pháp")
    snap("61-ngu-phap-sach", "Mẫu câu và ngữ pháp")
    tab("Bài tập")
    el(".school-quiz textarea").fill("これはスマホです。")
    el(".school-quiz .primary").click()
    snap("62-bai-tap-sach", "Chữa bài đặt câu")
    el("dialog .back-link").click()
    unit(3)
    tab("Đọc & hội thoại")
    snap("63-doc-sach", "Bài đọc song ngữ")
    tab("Bài tập")
    el(".school-line select").select_option("12")
    size(p, 393, 852)
    snap("65-nghe-sach-mobile", "Bài nghe trên điện thoại")
    size(p, 1440, 1080)
    el("dialog .back-link").click()
    unit(4)
    tab("Bài tập")
    el(".school-line select").select_option("12")
    for word in ["会社の","昼","休み","は","12時","から","1時半","まで","です"]:
        el(".school-chips").get_by_text(word,exact=True).click()
    snap("64-xep-cau", "Sắp xếp từ thành câu")
    el("dialog .back-link").click()


def album(browser, base, code):
    slug = LANGS[code]
    group = ROOT / slug
    group.mkdir(parents=True, exist_ok=True)
    photos = []

    def add(file, label, full=False):
        print(slug, file, flush=True)
        shot(p, group / (file + ".jpg"), full)
        photos.append((file, label))

    p = start(browser, base, code, 1080 / 412)
    size(p, 412, 515)
    add("01-bia", "Ảnh bìa dọc")
    p.context.close()
    p = start(browser, base, code, 1080 / 513)
    size(p, 513, 912)
    add("02-story", "Trang chủ trên điện thoại")
    add("03-dien-thoai", "Toàn trang trên điện thoại", True)
    p.locator(".cards").evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    assert p.locator("nav").is_visible()
    add("04-menu", "Thanh điều hướng dưới cùng")
    p.context.close()

    p = start(browser, base, code)
    el = p.locator
    btn = lambda label: p.get_by_role("button", name=label, exact=True)
    words = p.request.get(base + "/api/catalog").json()["catalog"][code]
    levels = el(".levels button").all_inner_texts()

    def home():
        size(p, 1360, 800)

    def close():
        el("dialog").last.locator(".modalTitle button.round").click()
        if not el("dialog").count():
            home()

    def modal(file, label, width=720, height=900):
        dialog = el("dialog").last
        dialog.wait_for()
        size(p, width, height)
        p.wait_for_timeout(100)
        need = dialog.evaluate("d=>d.scrollHeight")
        if need > height * .88:
            size(p, width, math.ceil((need + 5) / .88))
        dialog.evaluate("d=>d.scrollTop=0")
        assert dialog.evaluate("d=>d.scrollHeight<=d.clientHeight+2"), file
        add(file, label)

    def nav(name):
        el("nav").get_by_role("button", name=name, exact=True).click()

    home()
    p.set_viewport_size({"width": 1360, "height": math.ceil(el(".cards").bounding_box()["y"]+el(".cards").bounding_box()["height"]+15)})
    add("05-trang-chu", "Trang chủ máy tính")
    home()
    add("06-toan-trang", "Toàn trang máy tính", True)
    el(".select").click()
    add("07-ngon-ngu", "Chuyển ngôn ngữ")
    p.keyboard.press("Escape")
    el(".hero .pause").click()
    add("08-tam-dung", "Tạm dừng hiệu ứng")
    el(".hero .pause").click()
    el(".actions .primary").click()
    modal("51-chon-cap", "Bắt đầu học · chọn cấp độ")
    assert not el(".start-flow .list").count()
    el(".step-levels button").first.click()
    modal("52-chon-ky-nang", "Bắt đầu học · chọn kỹ năng")
    close()
    nav("Giới thiệu")
    modal("09-gioi-thieu", "Giới thiệu")
    close()
    el(".actions .secondary").click()
    modal("10-lo-trinh", "Lộ trình học")
    close()
    nav("Ôn luyện")
    modal("11-on-luyen", "Ôn luyện theo cấp độ")
    el("dialog .list").filter(has_text="Ôn từ theo chủ đề").click()
    el(".review-word").first.wait_for()
    modal("56-on-tu", "Ôn sáu từ theo chủ đề")
    el(".review-word .link").first.click()
    el(".lookup-back").click()
    btn("Kiểm tra 6 từ").click()
    modal("57-kiem-tra-tu","Kiểm tra nghĩa của từ")
    el(".review .school-options button").first.click()
    btn("Câu tiếp theo").click()
    close()
    nav("Ôn luyện")
    el("dialog .list").filter(has_text="Ôn từ theo chủ đề").click()
    assert "2 / 6" in el(".review").inner_text()
    close()
    nav("Tài liệu ôn thi")
    modal("12-tai-lieu", "Tài liệu ôn thi và đề mẫu")
    close()
    el(".voicePicker").click()
    if code == "vi":
        for i, area in enumerate(["bac", "trung", "nam"]):
            el(".accents button").nth(i).click()
            modal("13-giong-" + area, "Giọng miền " + ["Bắc", "Trung", "Nam"][i])
    else:
        modal("13-giong-doc", "Giọng đọc OmniVoice")
    close()

    el(".vocab .today button").first.click()
    modal("14-tu-vung", "Từ vựng và mẫu câu")
    close()
    previous=el(".today button").first.inner_text()
    btn("Từ tiếp").click()
    assert previous != el(".today button").first.inner_text()
    add("15-tu-hom-nay", "Đổi từ vựng hôm nay", True)
    btn("Từ trước").click()
    el(".features .link").click()
    modal("16-so-trong", "Sổ tay trước khi lưu")
    close()
    el(".quick button").first.click()
    el("dialog .detail").first.wait_for()
    # Chỉ chụp phần kết quả đầu cho truy vấn khớp nhiều mục.
    size(p, 720, 900)
    add("17-tu-dien", "Tra từ, phiên âm, nghĩa và ví dụ")
    el("dialog .detail").first.get_by_role("button", name="Lưu từ").click()
    close()
    el(".features .link").click()
    modal("18-so-tay", "Sổ tay đã lưu từ")
    close()
    el(".features input").fill("ni3hao3" if code == "zh" else words[0]["word"])
    el(".instant-word").first.wait_for()
    el(".features").evaluate("e=>e.scrollIntoView({behavior:'instant',block:'center'})")
    add("18-tra-nhanh", "Tra từ ngay khi gõ")
    el(".features input").fill({"ja":"densha","zh":"hao peng","en":"butterfly","vi":"học sinh"}[code])
    el(".instant-word").filter(has_text={"ja":"電車","zh":"好朋友","en":"butterfly","vi":"học sinh"}[code]).first.wait_for()
    add("53-tra-sql","Tra từ trong kho mở rộng")
    el(".features input").fill("")
    home()
    el(".login").click()
    modal("19-dang-nhap", "Đăng nhập ở chế độ khách")
    close()
    el("footer button").last.click()
    modal("19-ho-so", "Thông tin cá nhân trước đăng nhập")
    close()

    # Bốn kỹ năng và kết quả qua các thao tác thông thường.
    for skill, (key, title) in enumerate(zip(["nghe", "noi", "doc", "viet"], ["Nghe", "Nói", "Đọc", "Viết"])):
        el(".cards .card").nth(skill).click()
        el(".exercise").wait_for()
        prefix = str(20 + skill) + "-" + key
        modal(prefix, "Luyện " + title.lower())
        if skill == 1:
            btn("Ghi âm thử").click()
            btn("Dừng ghi").wait_for()
            modal(prefix + "-ghi", "Đang ghi âm bằng mic thử nghiệm")
            btn("Dừng ghi").click()
            el(".exercise audio").wait_for()
            p.wait_for_timeout(300)
            modal(prefix + "-phat-lai", "Nghe lại bản ghi thử")
            btn("Khẩu hình").click()
            el("dialog.pronunciation").wait_for()
            size(p,1100,950)
            add("54-quay-lai","Khẩu hình trong bài luyện nói")
            btn("Quay lại luyện nói").click()
            el(".exercise audio").wait_for()
        if skill == 3:
            el(".handwriting button").first.click()
            if code in ["ja", "zh"]:
                btn("Thứ tự nét").click()
                el(".guide").wait_for()
                btn("Nét sau").click()
                data = json.loads(Path("public/strokes/"+code+".json").read_text(encoding="utf-8"))
                lines = data["letters"][words[0]["word"][0]]
            elif code == "en":
                lines = [[[24,12],[24,79]],[[24,43],[39,33],[56,33],[71,45],[71,64],[58,78],[41,78],[24,69]]]
            else:
                lines = [[[18,24],[78,78]],[[78,24],[18,78]]]
            pad = el(".pad svg").first
            pad.scroll_into_view_if_needed()
            p.wait_for_timeout(300)
            box = pad.bounding_box()
            for line in lines:
                for j,(x,y) in enumerate(line):
                    p.mouse.move(box["x"]+x*box["width"]/100,box["y"]+y*box["height"]/100)
                    if not j:
                        p.mouse.down()
                p.mouse.up()
            assert el(".candidates button").first.inner_text()==words[0]["word"][0]
            modal(prefix+"-viet-tay", "Viết tay và gợi ý chữ" if code not in ["ja","zh"] else "Viết tay và xem thứ tự nét")
            btn("Viết tay").click()
            el(".exercise form > details summary").click()
            modal(prefix + "-goi-y", "Mở gợi ý khi viết")
        for j, word in enumerate(words[:3]):
            if skill in [0, 2]:
                answer = word["word" if skill == 0 else "meaning"]
                el(".answers button").filter(has_text=re.compile(re.escape(answer) + "$", re.I)).first.click()
            elif skill == 1:
                btn("Đã tự luyện câu này").click()
            else:
                if j == 0:
                    p.get_by_label("Đáp án",exact=True).fill(word["word"][:-1])
                    btn("Kiểm tra").click()
                    modal(prefix + "-thu-lai", "Phản hồi khi nhập sai")
                p.get_by_label("Đáp án",exact=True).fill(word["word"])
                btn("Kiểm tra").click()
            el(".exercise .note").wait_for()
            if j == 2:
                modal(prefix + "-xong", "Hoàn thành bài " + title.lower())
            else:
                btn("Câu tiếp theo").click()
        close()
    nav("Ôn luyện")
    modal("24-tien-do", "Đã luyện đủ bốn kỹ năng")
    close()

    if code == "ja":
        el("main .supplement button").click()
        modal("25-hoc-duong", "Tiếng Nhật học đường", 1440, 1080)
        school_pages(p, add)
        el(".school-menu .list").last.click()
        el(".dialogue summary").click()
        modal("26-hoi-thoai", "Hội thoại song ngữ")
        el(".dialogue summary").click()
        for i in range(4):
            el(".school-options button").nth(i).click()
            if i == 0:
                modal("27-dap-an", "Chữa bài nghe hội thoại")
            el(".school-review > button.primary").click()
        modal("28-ket-qua", "Điểm riêng của bài bổ sung")
        close()

    el(".tools button").first.click()
    el(".anatomy svg").wait_for()
    modal("30-mo-hinh-3d", "Khẩu hình 3D cắt nghiêng", 1100, 1040)
    btn("Chính diện").click()
    modal("31-chinh-dien", "Khẩu hình 3D chính diện", 1100, 1040)
    btn("Nét vẽ 2D").click()
    for i, tab in enumerate(TABS[code]):
        if i:
            el(".sound-chart .sound-tabs button").nth(i).click()
        el(".sound-grid button").nth(SOUNDS[code][i]).click()
        p.wait_for_timeout(700)
        title = el(".sound-chart .sound-tabs button").nth(i).inner_text() if code!="en" else "Chữ cái và IPA"
        modal(str(32+i)+"-"+tab, "Nét vẽ 2D · " + title, 1100, 1040)
    el(".drawing-bar button").click()
    modal("35-an-nhan", "Ẩn chú thích khẩu hình", 1100, 1040)
    el(".drawing-bar button").click()
    el(".sound-nav button").first.click()
    el(".sound-controls button").last.click()
    p.wait_for_timeout(550)
    size(p, 450, 875)
    el("dialog").evaluate("e=>e.scrollTop=0")
    add("36-nghe-cham", "Phím chuyển âm và nghe chậm trên điện thoại")
    size(p, 1100, 1040)
    el(".sound-words button[aria-haspopup]").last.click()
    el("dialog:not(.pronunciation) .detail").first.wait_for()
    add("37-tra-tu-theo-am", "Tra từ trực tiếp từ bảng âm")
    close()
    el("dialog").evaluate("e=>e.scrollTop=e.scrollHeight")
    add("38-video", "Khu vực video phát âm và liên kết YouTube")
    close()

    for i, level in enumerate(levels):
        el(".levels button").nth(i).click()
        el(".tools button").nth(1).click()
        assert set(el(".detail h3").all_inner_texts())=={w["word"] for w in words[3*i:3*i+3]}
        if i:
            modal("4"+str(i)+"-mau-cau", "Từ vựng và mẫu câu · " + level)
        close()
    if code=="ja":
        el("footer a").click()
        el(".privacy article").wait_for()
        size(p, 920, 1100)
        add("50-quyen-rieng-tu", "Quyền riêng tư", True)
    photos.append(("55-cham-giong","Chấm giọng bằng Whisper trên thiết bị"))
    p.context.close()
    lines = ["# Tiếng " + NAMES[code], "", "[Tất cả chủ đề](../README.md)", "",
             "Chọn ảnh để xem kích thước gốc. Các thao tác ghi âm dùng tín hiệu thử của Chrome.", ""]
    for file, label in photos:
        lines += ["### " + label, "", f"[![{label}]({file}.jpg)]({file}.jpg)", ""]
    (group / "README.md").write_text("\n".join(lines),encoding="utf-8")


def account_demo(browser, base):
    """Chụp giao diện tài khoản với dữ liệu giả, không gửi hồ sơ lên máy chủ."""
    p = browser.new_page(viewport={"width": 720, "height": 1000},
                         device_scale_factor=1.5, locale="vi-VN")
    p.set_default_timeout(8000)
    # Hình mèo minh họa và tên giả, chỉ dùng trong phiên chụp ảnh.
    from urllib.parse import quote
    cat = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <rect width="100" height="100" fill="#ffdda8"/>
    <path d="M15 58L17 17Q19 9 37 29Q50 24 63 29Q81 9 83 17L85 58C88 95 12 95 15 58" fill="white" stroke="#5b3840" stroke-width="4"/>
    <path d="M22 25L31 33L22 39M78 25L69 33L78 39" fill="#fb9693"/>
    <path d="M36 53v4M64 53v4M45 65Q48 69 50 64Q52 69 55 65" stroke="#553342" stroke-width="5" stroke-linecap="round" fill="none"/>
    <circle cx="27" cy="63" r="5" fill="#ffaaa2"/><circle cx="73" cy="63" r="5" fill="#ffaaa2"/></svg>"""
    user = dict(name="Minh Anh", birthday="", phone="", citizen="", address="", avatar="data:image/svg+xml,"+quote(cat))
    p.route("**/api/profile", lambda r: r.fulfill(json={"configured": True, "user": user,"admin":True}))
    saved = {"ja桜", "enbook"}

    def study(route):
        if route.request.method == "GET":
            route.fulfill(json={"bookmarks": sorted(saved), "progress": ["ja-0-0","zh-0-2"],"drafts":{"ja-0-1":{"pos":1},"zh-0-3":{"pos":2}}})
            return
        change = route.request.post_data_json
        if change["kind"] == "import":
            saved.update(change["entries"])
        elif change["kind"] == "bookmark":
            (saved.add if change["active"] else saved.discard)(change["id"])
        else:
            route.abort()
            return
        route.fulfill(json={"ok": True})

    p.route("**/api/study", study)
    p.add_init_script("""localStorage.setItem('hy.bookmarks',JSON.stringify(['zh爬山','vikhăn']))""")
    p.goto(base, wait_until="networkidle")
    p.locator(".member-photo img").wait_for()
    size(p,1360,800)
    shot(p,ROOT/"minh-hoa/07-ten-va-anh.jpg")
    size(p,393,852)
    shot(p,ROOT/"minh-hoa/08-ten-va-anh-mobile.jpg")
    p.locator(".member").click()
    p.locator(".saved-account .secondary").wait_for()
    size(p,1140,1000)
    shot(p, ROOT / "minh-hoa/01-tai-khoan.jpg",True)
    size(p,393,852)
    shot(p, ROOT / "minh-hoa/03-ca-nhan-mobile.jpg",True)
    p.get_by_role("button",name="Chỉnh sửa").click()
    shot(p, ROOT / "minh-hoa/04-chinh-sua.jpg",True)
    p.get_by_role("button",name="Đóng chỉnh sửa").click()
    p.locator(".saved-account .secondary").click()
    p.get_by_text("Tiếng Trung · 1 từ",exact=True).wait_for()
    assert saved == {"ja桜", "enbook", "zh爬山", "vikhăn"}
    p.locator(".saved-account .list").filter(has_text="Tiếng Trung").click()
    p.locator("dialog").get_by_text("爬山", exact=True).wait_for()
    size(p, 720, 900)
    shot(p, ROOT / "minh-hoa/02-so-tay.jpg")
    with p.expect_response(lambda r: r.url.endswith("/api/study") and r.request.method == "POST"):
        p.locator("dialog").get_by_role("button", name="Bỏ lưu từ").click()
    assert "zh爬山" not in saved
    p.route("**/api/admin*",lambda r:r.fulfill(json={"more":False,"accounts":[dict(id="demo000"+str(i),created="2026-12-06",name=n,admin=i==0,locked=i==2,drafts=[dict(lesson="ja-1-2",pos=2,date="2026-12-10")],finished=[dict(lesson="zh-0-0",count=1,date="2026-12-09")]) for i,n in enumerate(["Quản trị viên minh họa","Học viên A","Học viên B"])]}))
    size(p,1080,930)
    p.goto(base+"/admin",wait_until="networkidle")
    p.locator("details summary").nth(1).click()
    shot(p,ROOT/"minh-hoa/05-quan-tri.jpg",True)
    size(p,393,852)
    shot(p,ROOT/"minh-hoa/06-quan-tri-mobile.jpg",True)
    p.context.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lang", choices=[*LANGS, "demo"])
    parser.add_argument("--local", action="store_true")
    options = parser.parse_args()
    with sync_playwright() as playwright:
        chrome = playwright.chromium.launch(channel="chrome",headless=True,
            args=["--enable-unsafe-swiftshader","--use-fake-device-for-media-stream","--mute-audio"])
        base = "http://127.0.0.1:3000" if options.local else SITE
        for code in ([options.lang] if options.lang else [*LANGS, "demo"]):
            if code == "demo":
                account_demo(chrome, base)
            else:
                album(chrome, base, code)
        chrome.close()
