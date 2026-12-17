"""Dùng âm thanh bài học thay mic thật, chạy Whisper trên Chrome."""
from capture_pr import start,shot,ROOT,sync_playwright,json,Path,LANGS
import sys
base=sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:3000"
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="chrome",headless=True,args=["--mute-audio"])
    p=start(browser,base,"en",1.5)
    p.set_viewport_size({"width":740,"height":1120})
    audio=json.loads(Path("src/audio.json").read_text(encoding="utf8"))
    for code in ["en","zh","vi","ja"]:
        p.locator(".select").click()
        p.locator(".choices button").nth(list(LANGS).index(code)).click()
        p.locator(".cards button").nth(1).click()
        p.locator(".exercise").wait_for()
        url=list(audio[code if code!="vi" else "vi-north"].values())[2]
        p.evaluate("""async url=>{
            const ctx=new AudioContext()
            const buf=await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer())
            navigator.mediaDevices.getUserMedia=async ()=>{
                await ctx.resume()
                const dst=ctx.createMediaStreamDestination()
                const s=ctx.createBufferSource()
                s.buffer=buf;s.connect(dst);s.start(ctx.currentTime+.2)
                return dst.stream
            }
            window.ms=buf.duration*1000+550
        }""",url)
        p.get_by_text("Ghi âm thử",exact=True).click()
        p.get_by_text("Dừng ghi",exact=True).wait_for()
        p.wait_for_timeout(p.evaluate("window.ms"))
        p.get_by_text("Dừng ghi",exact=True).click()
        p.get_by_text("Chấm giọng",exact=True).click()
        p.locator(".speech-grade").wait_for(timeout=150000)
        print(code,p.locator(".speech-grade").inner_text(),flush=True)
        shot(p,ROOT/LANGS[code]/"55-cham-giong.jpg")
        p.get_by_text("Khẩu hình",exact=True).click()
        p.get_by_text("Quay lại luyện nói",exact=True).click()
        assert p.locator(".speech-grade").count() and p.locator("audio").count()
        p.locator(".modalTitle button.round").click()
    browser.close()
