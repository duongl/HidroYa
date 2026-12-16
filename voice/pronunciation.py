"""Extend stable voiced portions of isolated practice clips. Leave sentences alone."""
from pathlib import Path
import argparse
import hashlib
import json
import shutil
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / "public" / "audio"
WORK = ROOT / "tmp" / "pronunciation"
STAGE = WORK / "preview"
TAG = "HidroYa pronunciation v1"
SR = 24000
MS = SR // 1000


def level(x):
    """Active speech RMS in 10 ms frames, excluding lead-in and trailing silence."""
    size = 10 * MS
    frames = x[:len(x) // size * size].reshape(-1, size)
    power = np.mean(frames ** 2, axis=1)
    active = power > max(1e-5, power.max() * 10 ** (-3.2))
    if not active.any():
        raise ValueError("Không tìm thấy tiếng đọc")
    return 10 * np.log10(power[active].mean()), active.sum() * .01


def extra_seconds(code, row, duration):
    text = row["text"]
    if row["kind"] == "kana":
        # One short mora. Avoid turning a Japanese short vowel into a long one.
        return min(.10, max(.035, .25 - duration), duration * .6)
    if row["kind"] == "word":
        return min(.095, duration * (.16 if duration < .38 else .11))
    ratio = .19
    if code == "zh":
        ratio = .12 if text in "大日字是爱二六快月骂" or text == "好吗？" else .21
    if code.startswith("vi") and text in ("Á, ăn.", "Ớ, ấm.", "Ê, ếch.", "Cây mạ."):
        ratio = .09
    return min(.145, duration * ratio)


def voiced_cycles(x):
    """Find pitch-period splices by normalized autocorrelation, every 6 ms."""
    window = 12 * MS
    lag_min, lag_max = 58, 272
    length = window + lag_max
    hop = 6 * MS
    # Never extend the leading burst or release into silence.
    windows = np.lib.stride_tricks.sliding_window_view(x, length)[::hop]
    energy = np.mean(windows ** 2, axis=1)
    peaks = np.flatnonzero(energy > energy.max() * .012)
    lags = np.arange(lag_min, lag_max + 1)
    candidates = []
    for i in peaks:
        w = windows[i]
        a = w[:window]
        powers = np.r_[0., np.cumsum(w * w)]
        norm = np.sqrt(powers[window] * (powers[lags+window]-powers[lags]))
        scores = np.correlate(w, a, mode="valid")[lags] / np.maximum(norm, 1e-12)
        # Prefer the first strong peak over its multiples.
        index = np.argmax(scores - lags * .00045)
        score = scores[index]
        if score < .79:
            continue
        period = int(lags[index])
        candidates.append((i*hop, period, float(score)))
    return candidates


def extend(x, seconds):
    # Insert whole periods only in stable voiced spans. A raised-cosine splice
    # moves from a later cycle to a matching earlier cycle without shifting pitch.
    candidates = voiced_cycles(x)
    if not candidates:
        return x
    # Spread insertions across syllables, rather than looping a single vowel.
    target = min(round(seconds * SR), sum(p for _, p, _ in candidates))
    weights = np.array([score**3 * period for _,period,score in candidates])
    budgets = target * np.cumsum(weights) / weights.sum()
    cursor, added = 0, 0
    parts = []
    for (start, period, _), budget in zip(candidates, budgets):
        if added + period/2 > budget:
            continue
        # 6 ms crossfade in the centre of the 12 ms correlation window.
        begin = start + 3*MS
        end = begin + 6*MS
        fade = .5 - .5*np.cos(np.linspace(0, np.pi, end-begin))
        parts.extend((x[cursor:begin+period], x[begin+period:end+period]*(1-fade) + x[begin:end]*fade))
        cursor = end
        added += period
    return np.concatenate([*parts,x[cursor:]])


def prepare(src, dest, code, row):
    x, sr = sf.read(src)
    if sr != SR or x.ndim != 1 or not np.isfinite(x).all():
        raise ValueError(src)
    # The original 'weather' take has an isolated pop at 850 ms, after
    # 370 ms of silence. Never apply this correction to a new recording.
    if code == "en" and row["text"] == "weather" and digest(src) == (
        "c8e261f126d128c600eba8027d01581f2d46a4bc81df9d257a8d305022c16a4f"
    ):
        x[700 * MS:] = 0
    before, duration = level(x)
    y = extend(x, extra_seconds(code,row,duration))
    # Lift quiet clips more, keep already loud clips comfortable. Leave headroom
    # for the MP3 encoder and soften only the largest peaks.
    gain_db = np.clip(-16.7 - level(y)[0], -9, 15)
    y *= 10 ** (gain_db / 20)
    over = np.abs(y) > .64
    y[over] = np.sign(y[over]) * (.64 + .19 * np.tanh((np.abs(y[over])-.64)/.19))
    dest.parent.mkdir(parents=True, exist_ok=True)
    with sf.SoundFile(dest, "w", SR, 1, compression_level=.2) as stream:
        stream.comment = TAG
        stream.write(y)
    with sf.SoundFile(dest) as stream:
        if stream.copy_metadata().get("comment") != TAG:
            raise ValueError("Không lưu được dấu nhận biết bản đã xử lý")
    out, rate = sf.read(dest)
    after, active = level(out)
    peak = np.max(np.abs(out))
    if rate != SR or not np.isfinite(out).all() or peak >= .98 or len(out) < len(x):
        raise ValueError(f"{src}: peak={peak}, rate={rate}")
    return dict(code=code, kind=row["kind"], text=row["text"], source=digest(src), before=before, after=after,
                seconds=duration, active=active, extra=(len(out)-len(x))/SR, peak=peak)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply",action="store_true",help="Cập nhật bản đọc đã nghe thử")
    args = parser.parse_args()
    manifest = json.loads((ROOT / "voice" / "script.json").read_text("utf8"))
    results = []
    pending = {}
    for code, rows in manifest.items():
        for row in rows:
            if row["kind"] not in ("alphabet","kana","word"):
                continue
            path = Path(code) / (row["name"] + ".mp3")
            if path in pending:
                continue
            src = AUDIO / path
            with sf.SoundFile(src) as f:
                if f.copy_metadata().get("comment") == TAG:
                    continue
            original = digest(src)
            results.append(prepare(src, STAGE / path, code, row))
            pending[path] = original
    if not results:
        print("Các bản đọc đã được xử lý.")
        return
    (WORK / "levels.json").write_text(json.dumps(results, ensure_ascii=False, indent=2),encoding="utf8")
    for kind in ("kana","alphabet","word"):
        rows = [r for r in results if r["kind"] == kind]
        if rows:
            print(kind,len(rows), "median", {k: round(float(np.median([r[k] for r in rows])),3)
                  for k in ("seconds","active","extra","before","after")})
    print("peak",max(r["peak"] for r in results))
    if args.apply:
        for path, original in pending.items():
            src = AUDIO / path
            if digest(src) != original:
                raise ValueError(f"Tệp vừa thay đổi: {src}")
            backup = WORK / "originals" / path.parent / (original + ".mp3")
            backup.parent.mkdir(parents=True, exist_ok=True)
            if not backup.exists():
                shutil.copyfile(src,backup)
            if digest(backup) != original:
                raise ValueError(backup)
            staged = STAGE / path
            staged.replace(src)
        print("Đã cập nhật",len(pending),"tệp.")
    else:
        print("Nghe thử tại",STAGE)


if __name__ == "__main__":
    main()
