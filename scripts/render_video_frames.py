import os
import sys
import subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FFMPEG = r"C:\Users\Shubham\AppData\Local\Programs\Python\Python312\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v9.0.2.exe"
AUDIO_FILE = "demo-output/ANGARAK_DEMO_AUDIO_MASTER.wav"
OUTPUT_MP4 = "demo-output/ANGARAK_25_SECOND_DEMO.mp4"
RAW_DIR = "demo-output/raw_scenes"

WIDTH = 1920
HEIGHT = 1080
FPS = 30
TOTAL_FRAMES = 750  # Exactly 25.00 seconds at 30 fps

# Load fonts
try:
    font_sub = ImageFont.truetype("C:\\Windows\\Fonts\\segoeuib.ttf", 28)
    font_sub_sm = ImageFont.truetype("C:\\Windows\\Fonts\\segoeui.ttf", 24)
    font_title = ImageFont.truetype("C:\\Windows\\Fonts\\segoeuib.ttf", 74)
    font_devanagari = ImageFont.truetype("C:\\Windows\\Fonts\\segoeui.ttf", 36)
    font_tagline = ImageFont.truetype("C:\\Windows\\Fonts\\segoeuib.ttf", 34)
    font_badge = ImageFont.truetype("C:\\Windows\\Fonts\\segoeuib.ttf", 26)
except Exception:
    font_sub = ImageFont.load_default()
    font_title = font_sub
    font_devanagari = font_sub
    font_tagline = font_sub
    font_badge = font_sub

# Cache images
def load_img(fname):
    p = os.path.join(RAW_DIR, fname)
    if os.path.exists(p):
        img = Image.open(p).convert("RGBA")
        if img.size != (WIDTH, HEIGHT):
            img = img.resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS)
        return img
    else:
        # Fallback blank
        return Image.new("RGBA", (WIDTH, HEIGHT), (15, 15, 15, 255))

print("Pre-loading raw scene captures...")
img_home = load_img("scene1_home.jpg")
img_explore_global = load_img("scene2_explore_global.jpg")
img_explore_gale = load_img("scene2_explore_gale.jpg")
img_explore_regional = load_img("scene2_explore_regional.jpg")

img_terrain_surf = load_img("scene3_terrain_surface.jpg")
img_terrain_dem = load_img("scene3_terrain_dem.jpg")
img_terrain_slope = load_img("scene3_terrain_slope.jpg")
img_terrain_ev = load_img("scene3_terrain_evidence.jpg")
img_terrain_samp = load_img("scene3_terrain_sampled.jpg")

img_plan_routes = load_img("scene4_planner_routes.jpg")
img_plan_b = load_img("scene4_planner_route_b.jpg")
img_plan_c = load_img("scene4_planner_route_c.jpg")

img_sci_over = load_img("scene5_science_overview.jpg")
img_sci_det = load_img("scene5_science_detail.jpg")

img_rover_init = load_img("scene6_rover_initial.jpg")
rover_moves = [load_img(f"scene6_rover_moving_{i}.jpg") for i in range(1, 6)]

img_astro_ready = load_img("scene7_mission_ready.jpg")
astro_walks = [load_img(f"scene7_mission_walk_{i}.jpg") for i in range(1, 9)]
img_astro_fp = load_img("scene7_mission_first_person.jpg")

img_data_cat = load_img("scene8_data_catalogue.jpg")
img_data_det = load_img("scene8_data_detail.jpg")

# Load logo
logo_path = "public/images/angarak-logo.png"
if os.path.exists(logo_path):
    logo_img = Image.open(logo_path).convert("RGBA")
    logo_img = logo_img.resize((140, 140), Image.Resampling.LANCZOS)
else:
    logo_img = None

def blend(img1, img2, alpha):
    # alpha 0.0 -> img1, 1.0 -> img2
    alpha = max(0.0, min(1.0, alpha))
    return Image.blend(img1, img2, alpha)

def zoom_in(img, factor):
    # factor e.g. 1.02
    if factor <= 1.0001:
        return img
    w, h = img.size
    nw, nh = int(w * factor), int(h * factor)
    dw, dh = nw - w, nh - h
    res = img.resize((nw, nh), Image.Resampling.BILINEAR)
    crop_box = (dw // 2, dh // 2, dw // 2 + w, dh // 2 + h)
    return res.crop(crop_box)

def draw_subtitles(draw, chunks, center_y=1010):
    # chunks: list of (text, is_highlight)
    # Calculate total width
    total_w = 0
    space_w = draw.textlength(" ", font=font_sub)
    for i, (text, _) in enumerate(chunks):
        total_w += draw.textlength(text, font=font_sub)
        if i < len(chunks) - 1 and not text.endswith(" "):
            total_w += space_w

    pad_x = 28
    pad_y = 12
    rect_w = total_w + pad_x * 2
    rect_h = 44 + pad_y * 2
    left = (WIDTH - rect_w) // 2
    top = center_y - rect_h // 2

    # Draw rounded dark glass pill
    draw.rounded_rectangle([left, top, left + rect_w, top + rect_h], radius=22, fill=(12, 12, 14, 218), outline=(255, 255, 255, 38), width=1)

    # Draw text chunks
    curr_x = left + pad_x
    for i, (text, is_hi) in enumerate(chunks):
        color = (201, 71, 38, 255) if is_hi else (255, 255, 255, 255)
        draw.text((curr_x, top + pad_y + 4), text, font=font_sub, fill=color)
        curr_x += draw.textlength(text, font=font_sub)
        if i < len(chunks) - 1 and not text.endswith(" "):
            curr_x += space_w

def draw_top_url_pill(draw):
    # Floating top-right URL pill: angarak.vercel.app
    text = "angarak.vercel.app"
    w = draw.textlength(text, font=font_badge)
    pill_w = w + 48
    pill_h = 36
    x = WIDTH - pill_w - 32
    y = 20
    draw.rounded_rectangle([x, y, x + pill_w, y + pill_h], radius=18, fill=(255, 255, 255, 230), outline=(201, 71, 38, 90), width=1)
    # Red dot
    draw.ellipse([x + 14, y + 14, x + 22, y + 22], fill=(201, 71, 38, 255))
    draw.text((x + 28, y + 6), text, font=font_badge, fill=(17, 17, 17, 255))

def render_final_brand_screen(frame_idx_in_scene, num_frames=90):
    # Frame 660..749
    # Stunning cinematic dark Martian reveal
    alpha = min(1.0, frame_idx_in_scene / 18.0) # smooth fade in
    base = img_home.copy()
    # Dim base image slightly for epic brand focus
    darkener = Image.new("RGBA", (WIDTH, HEIGHT), (10, 10, 14, int(160 * alpha)))
    comp = Image.alpha_composite(base, darkener)
    draw = ImageDraw.Draw(comp)

    center_x = WIDTH // 2
    center_y = HEIGHT // 2 - 40

    # Draw logo
    if logo_img:
        lw, lh = logo_img.size
        comp.paste(logo_img, (center_x - lw // 2, center_y - 180), logo_img)

    # Title: ANGARAK
    title = "ANGARAK"
    tw = draw.textlength(title, font=font_title)
    draw.text((center_x - tw // 2, center_y - 10), title, font=font_title, fill=(255, 255, 255, 255))

    # Devanagari: (अंगारक)
    dev = "(अंगारक)"
    dw = draw.textlength(dev, font=font_devanagari)
    draw.text((center_x - dw // 2, center_y + 80), dev, font=font_devanagari, fill=(201, 71, 38, 255))

    # Tagline: Every step on Mars. Mapped. Measured. Mission-ready.
    tagline = "Every step on Mars. Mapped. Measured. Mission-ready."
    tag_w = draw.textlength(tagline, font=font_tagline)
    draw.text((center_x - tag_w // 2, center_y + 140), tagline, font=font_tagline, fill=(240, 240, 240, 255))

    # Website link pill
    url_text = "🌐 angarak.vercel.app"
    uw = draw.textlength(url_text, font=font_badge)
    pw = uw + 44
    ph = 44
    px = center_x - pw // 2
    py = center_y + 205
    draw.rounded_rectangle([px, py, px + pw, py + ph], radius=22, fill=(201, 71, 38, 235), outline=(255, 255, 255, 120), width=1)
    draw.text((px + 22, py + 8), url_text, font=font_badge, fill=(255, 255, 255, 255))

    return comp

print(f"Starting video frame compilation: {TOTAL_FRAMES} frames at {FPS} FPS (exactly 25.00s)...")

# Setup FFmpeg pipe
cmd = [
    FFMPEG, "-y",
    "-f", "image2pipe",
    "-vcodec", "mjpeg",
    "-r", str(FPS),
    "-i", "-",
    "-i", AUDIO_FILE,
    "-c:v", "libx264",
    "-preset", "medium",
    "-crf", "18",
    "-pix_fmt", "yuv420p",
    "-c:a", "aac",
    "-b:a", "192k",
    "-t", "25.00",
    OUTPUT_MP4
]

proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)

for f in range(TOTAL_FRAMES):
    sec = f / FPS
    # -------------------------------------------------------------
    # SCENE 1: HOME (0.00 - 2.00s, frames 0..59)
    # -------------------------------------------------------------
    if f < 60:
        local_f = f
        progress = local_f / 60.0
        # Subtle Ken Burns push-in 1.0 -> 1.03
        frame_img = zoom_in(img_home, 1.0 + 0.03 * progress)
        draw = ImageDraw.Draw(frame_img)
        draw_top_url_pill(draw)
        draw_subtitles(draw, [
            ("ANGARAK", True),
            ("— Next-Generation Planetary Exploration Intelligence", False)
        ])

    # -------------------------------------------------------------
    # SCENE 2: EXPLORE MARS (2.00 - 5.00s, frames 60..149)
    # -------------------------------------------------------------
    elif f < 150:
        local_f = f - 60
        if local_f < 35:
            # Global globe
            frame_img = zoom_in(img_explore_global, 1.0 + 0.02 * (local_f / 35.0))
        elif local_f < 65:
            # Transition to Gale Crater
            blend_a = (local_f - 35) / 30.0
            frame_img = blend(img_explore_global, img_explore_gale, blend_a)
        else:
            # Regional Gale Crater
            blend_b = min(1.0, (local_f - 65) / 25.0)
            frame_img = blend(img_explore_gale, img_explore_regional, blend_b)
            frame_img = zoom_in(frame_img, 1.0 + 0.02 * ((local_f - 65) / 25.0))

        draw = ImageDraw.Draw(frame_img)
        draw_top_url_pill(draw)
        draw_subtitles(draw, [
            ("Explore ", False),
            ("MARS", True),
            (" in full 3D with authentic orbital datasets.", False)
        ])

    # -------------------------------------------------------------
    # SCENE 3: TERRAIN INTELLIGENCE (5.00 - 8.00s, frames 150..239)
    # -------------------------------------------------------------
    elif f < 240:
        local_f = f - 150
        if local_f < 22:
            frame_img = img_terrain_surf
        elif local_f < 44:
            # Switch to DEM
            blend_a = min(1.0, (local_f - 22) / 10.0)
            frame_img = blend(img_terrain_surf, img_terrain_dem, blend_a)
        elif local_f < 66:
            # Switch to Slope
            blend_b = min(1.0, (local_f - 44) / 10.0)
            frame_img = blend(img_terrain_dem, img_terrain_slope, blend_b)
        else:
            # Switch to Evidence & Sampling
            blend_c = min(1.0, (local_f - 66) / 10.0)
            frame_img = blend(img_terrain_slope, img_terrain_ev, blend_c)

        draw = ImageDraw.Draw(frame_img)
        draw_top_url_pill(draw)
        draw_subtitles(draw, [
            ("Analyze high-resolution ", False),
            ("TERRAIN", True),
            (", slope, and ", False),
            ("EVIDENCE", True),
            (" grades.", False)
        ])

    # -------------------------------------------------------------
    # SCENE 4: MISSION PLANNER (8.00 - 11.00s, frames 240..329)
    # -------------------------------------------------------------
    elif f < 330:
        local_f = f - 240
        if local_f < 30:
            frame_img = img_plan_routes
        elif local_f < 60:
            blend_a = min(1.0, (local_f - 30) / 12.0)
            frame_img = blend(img_plan_routes, img_plan_b, blend_a)
        else:
            blend_b = min(1.0, (local_f - 60) / 12.0)
            frame_img = blend(img_plan_b, img_plan_c, blend_b)
            frame_img = zoom_in(frame_img, 1.0 + 0.02 * ((local_f - 60) / 30.0))

        draw = ImageDraw.Draw(frame_img)
        draw_top_url_pill(draw)
        draw_subtitles(draw, [
            ("Plan evidence-aware ", False),
            ("TRAVERSE", True),
            (" routes with multi-criteria pathfinding.", False)
        ])

    # -------------------------------------------------------------
    # SCENE 5: SCIENCE EXPLORER (11.00 - 13.00s, frames 330..389)
    # -------------------------------------------------------------
    elif f < 390:
        local_f = f - 330
        if local_f < 28:
            frame_img = img_sci_over
        else:
            blend_a = min(1.0, (local_f - 28) / 12.0)
            frame_img = blend(img_sci_over, img_sci_det, blend_a)

        draw = ImageDraw.Draw(frame_img)
        draw_top_url_pill(draw)
        draw_subtitles(draw, [
            ("Discover authentic ", False),
            ("SCIENTIFIC TARGETS", True),
            (" across Mount Sharp.", False)
        ])

    # -------------------------------------------------------------
    # SCENE 6: CURIOSITY ROVER REPLAY (13.00 - 16.00s, frames 390..479)
    # -------------------------------------------------------------
    elif f < 480:
        local_f = f - 390
        # 6 rover stages
        stage_idx = min(5, int((local_f / 90.0) * 6))
        sub_progress = ((local_f / 90.0) * 6) - stage_idx
        stages = [img_rover_init] + rover_moves
        cur_img = stages[stage_idx]
        nxt_img = stages[min(len(stages) - 1, stage_idx + 1)]
        frame_img = blend(cur_img, nxt_img, sub_progress)
        frame_img = zoom_in(frame_img, 1.0 + 0.015 * sub_progress)

        draw = ImageDraw.Draw(frame_img)
        draw_top_url_pill(draw)
        draw_subtitles(draw, [
            ("Replay ", False),
            ("CURIOSITY", True),
            (" rover traverse with ", False),
            ("GROUND-TRUTH", True),
            (" telemetry.", False)
        ])

    # -------------------------------------------------------------
    # SCENE 7: ASTRONAUT MISSION MODE (16.00 - 20.00s, frames 480..599)
    # -------------------------------------------------------------
    elif f < 600:
        local_f = f - 480
        if local_f < 105:
            # 8 walking stages across 105 frames
            walk_progress = (local_f / 105.0) * 8.0
            walk_idx = min(7, int(walk_progress))
            sub_p = walk_progress - walk_idx
            cur_walk = astro_walks[walk_idx]
            nxt_walk = astro_walks[min(7, walk_idx + 1)]
            frame_img = blend(cur_walk, nxt_walk, sub_p)
            frame_img = zoom_in(frame_img, 1.0 + 0.012 * sub_p)
        else:
            # First person view helmet perspective for final 15 frames!
            fp_p = min(1.0, (local_f - 105) / 8.0)
            frame_img = blend(astro_walks[-1], img_astro_fp, fp_p)

        draw = ImageDraw.Draw(frame_img)
        draw_top_url_pill(draw)
        draw_subtitles(draw, [
            ("Simulate crewed surface ", False),
            ("MISSIONS", True),
            (" with real-time ", False),
            ("TERRAIN LOCOMOTION", True),
            (".", False)
        ])

    # -------------------------------------------------------------
    # SCENE 8: DATA & SOURCES (20.00 - 22.00s, frames 600..659)
    # -------------------------------------------------------------
    elif f < 660:
        local_f = f - 600
        if local_f < 30:
            frame_img = img_data_cat
        else:
            blend_a = min(1.0, (local_f - 30) / 12.0)
            frame_img = blend(img_data_cat, img_data_det, blend_a)

        draw = ImageDraw.Draw(frame_img)
        draw_top_url_pill(draw)
        draw_subtitles(draw, [
            ("Every metric backed by traceable, ", False),
            ("VERIFIED PLANETARY DATA", True),
            (".", False)
        ])

    # -------------------------------------------------------------
    # SCENE 9: FINAL BRAND REVEAL & OUTRO (22.00 - 25.00s, frames 660..749)
    # -------------------------------------------------------------
    else:
        local_f = f - 660
        frame_img = render_final_brand_screen(local_f, 90)
        draw = ImageDraw.Draw(frame_img)
        draw_subtitles(draw, [
            ("ANGARAK", True),
            ("— Every step on Mars. Mapped. Measured. Mission-ready.", False)
        ])

    # Save video frame
    frame_rgb = frame_img.convert("RGB")
    frame_rgb.save(proc.stdin, "JPEG", quality=92)

    if f % 75 == 0:
        print(f"Processed frame {f}/{TOTAL_FRAMES} ({f/TOTAL_FRAMES*100:.1f}%) [{(f/FPS):.2f}s / 25.00s]")

proc.stdin.close()
_, stderr = proc.communicate()

if proc.returncode != 0:
    print("FFmpeg error:", stderr.decode())
    sys.exit(1)

print(f"\n=== Video Render Complete: {OUTPUT_MP4} ===")
