#!/usr/bin/env python3
"""Build MintMemo demo video (<=3 min) locally from screenshots. PIL + ffmpeg."""
import subprocess, os, textwrap
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "video")
os.makedirs(OUT, exist_ok=True)
W, H = 1280, 720
BG = (13, 17, 23); FG = (230, 237, 243); ACC = (63, 185, 80); MUT = (139, 148, 158)
B = "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf"
R = "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf"
M = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"

def font(p, s): return ImageFont.truetype(p, s)

def wrap(d, text, f, width):
    lines = []
    for para in text.split("\n"):
        cur = ""
        for word in para.split():
            t = (cur + " " + word).strip()
            if d.textlength(t, font=f) <= width: cur = t
            else: lines.append(cur); cur = word
        lines.append(cur)
    return lines

def text_scene(name, kicker, title, body, mono=None):
    img = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 14, H], fill=ACC)
    y = 120
    d.text((90, y), kicker, font=font(B, 26), fill=ACC); y += 55
    for ln in wrap(d, title, font(B, 56), W - 180):
        d.text((90, y), ln, font=font(B, 56), fill=FG); y += 68
    y += 18
    for ln in wrap(d, body, font(R, 30), W - 180):
        d.text((90, y), ln, font=font(R, 30), fill=MUT); y += 42
    if mono:
        y += 26
        d.rounded_rectangle([90, y, W - 90, y + 64], 10, fill=(22, 27, 34))
        d.text((115, y + 16), mono, font=font(M, 26), fill=ACC)
    p = os.path.join(OUT, name); img.save(p); return p

def shot_scene(name, shot, caption, crop_top_frac=0.0):
    img = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(img)
    s = Image.open(os.path.join(ROOT, "screenshots", shot)).convert("RGB")
    # scale to height 720, center; crop vertically per frac for tall shots
    scale = H / s.height
    if s.width * scale > W * 0.72: scale = (W * 0.72) / s.width
    nw, nh = int(s.width * scale), int(s.height * scale)
    s = s.resize((nw, nh))
    x = (W - nw) // 2
    y = -int(max(0, nh - H) * crop_top_frac) if nh > H else (H - nh) // 2
    img.paste(s, (x, y))
    d.rectangle([0, H - 92, W, H], fill=(13, 17, 23))
    d.rectangle([0, H - 92, W, H - 88], fill=ACC)
    lines = wrap(d, caption, font(B, 30), W - 120)
    ty = H - 92 + (92 - len(lines) * 38) // 2
    for ln in lines:
        d.text(((W - d.textlength(ln, font=font(B, 30))) / 2, ty), ln, font=font(B, 30), fill=FG)
        ty += 38
    p = os.path.join(OUT, name); img.save(p); return p

scenes = [
    (text_scene("s1.png", "SUPERTEAM EARN · LONG TAIL", "MintMemo",
                "Paste a Solana mint. Get a cited risk memo in under a minute."), 7),
    (text_scene("s2.png", "THE PROBLEM", "A mint drops in the chat. Buy or not?",
                "Mint authority? Freeze authority? Real liquidity? Who holds the supply? "
                "Answering by hand takes twenty tabs — and nobody cites anything."), 10),
    (text_scene("s3.png", "THE AGENT", "One command, nine checks",
                "CoinGecko resolves the token and its market. GeckoTerminal reads DEX "
                "liquidity. Solana RPC reads the mint account directly — ground truth.",
                mono="node src/cli.mjs DezXAZ8z...PB263   # BONK"), 11),
    (shot_scene("s4.png", "01-verdict-and-snapshot.png",
                "Verdict first: BONK scores 95/100 — every figure cites its source"), 10),
    (shot_scene("s5.png", "02-full-memo.png",
                "Nine PASS / WARN / FAIL / UNKNOWN checks, each with its evidence", 0.25), 11),
    (shot_scene("s6.png", "03-comparables-and-sources.png",
                "Same-category comparables and a full source ledger — nothing guessed"), 10),
    (text_scene("s7.png", "HOW IT STAYS HONEST", "If data fails, the memo says so",
                "Missing endpoints become UNKNOWN, never invented numbers. Scoring is "
                "deterministic rules a judge can audit. Zero dependencies, Node 22+."), 10),
    (text_scene("s8.png", "MINTMEMO", "Data, not vibes.",
                "Built on CoinGecko data for the Long Tail track. "
                "Market data by CoinGecko."), 7),
]

segs = []
for i, (img, dur) in enumerate(scenes):
    seg = os.path.join(OUT, f"seg{i}.mp4"); segs.append(seg)
    subprocess.run(["ffmpeg", "-y", "-loop", "1", "-i", img,
                    "-vf", f"zoompan=z='min(zoom+0.0004,1.035)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={dur*25}:s={W}x{H}:fps=25",
                    "-t", str(dur), "-c:v", "libx264", "-pix_fmt", "yuv420p", seg],
                   check=True, capture_output=True)

lst = os.path.join(OUT, "list.txt")
open(lst, "w").write("".join(f"file '{s}'\n" for s in segs))
final = os.path.join(OUT, "mintmemo-demo.mp4")
subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", lst,
                "-c", "copy", final], check=True, capture_output=True)
probe = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration,size",
                        "-of", "csv=p=0", final], capture_output=True, text=True)
print(final, probe.stdout.strip())
