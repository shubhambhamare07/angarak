import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

WIDTH = 1920
HEIGHT = 1080

base_path = "demo-output/raw_scenes/scene7_mission_walk_4.jpg"
if not os.path.exists(base_path):
    base_path = "demo-output/raw_scenes/scene1_home.jpg"

base = Image.open(base_path).convert("RGBA")
if base.size != (WIDTH, HEIGHT):
    base = base.resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS)

# Create subtle cinematic dark vignette overlay for top and bottom readability
overlay = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
ov_draw = ImageDraw.Draw(overlay)

# Gradient header
for y in range(220):
    alpha = int(180 * (1.0 - y / 220.0)**1.5)
    ov_draw.line([(0, y), (WIDTH, y)], fill=(10, 10, 14, alpha))

# Gradient footer
for y in range(HEIGHT - 260, HEIGHT):
    alpha = int(210 * ((y - (HEIGHT - 260)) / 260.0)**1.3)
    ov_draw.line([(0, y), (WIDTH, y)], fill=(10, 10, 14, alpha))

comp = Image.alpha_composite(base, overlay)
draw = ImageDraw.Draw(comp)

# Fonts
font_title = ImageFont.truetype("C:\\Windows\\Fonts\\segoeuib.ttf", 64)
font_dev = ImageFont.truetype("C:\\Windows\\Fonts\\segoeui.ttf", 32)
font_tagline = ImageFont.truetype("C:\\Windows\\Fonts\\segoeuib.ttf", 30)
font_badge = ImageFont.truetype("C:\\Windows\\Fonts\\segoeuib.ttf", 22)

# Logo
logo_path = "public/images/angarak-logo.png"
if os.path.exists(logo_path):
    logo = Image.open(logo_path).convert("RGBA")
    logo = logo.resize((96, 96), Image.Resampling.LANCZOS)
    comp.paste(logo, (56, 48), logo)

# Header Title
draw.text((168, 48), "ANGARAK", font=font_title, fill=(255, 255, 255, 255))
draw.text((490, 72), "(अंगारक)", font=font_dev, fill=(201, 71, 38, 255))

# Top-Right Badges
# 1. Challenge Badge
draw.rounded_rectangle([WIDTH - 590, 52, WIDTH - 270, 94], radius=21, fill=(20, 20, 24, 210), outline=(255, 255, 255, 40), width=1)
draw.text((WIDTH - 572, 62), "SPACE APPS CHALLENGE 2026", font=font_badge, fill=(255, 255, 255, 255))

# 2. Live Web App Badge
draw.rounded_rectangle([WIDTH - 250, 52, WIDTH - 56, 94], radius=21, fill=(201, 71, 38, 235), outline=(255, 255, 255, 90), width=1)
draw.text((WIDTH - 232, 62), "angarak.vercel.app", font=font_badge, fill=(255, 255, 255, 255))

# Bottom Hero Tagline Bar
draw.rounded_rectangle([56, HEIGHT - 140, WIDTH - 56, HEIGHT - 50], radius=24, fill=(14, 14, 18, 225), outline=(255, 255, 255, 38), width=1)

# Terracotta accent bar
draw.rounded_rectangle([76, HEIGHT - 118, 82, HEIGHT - 72], radius=3, fill=(201, 71, 38, 255))

# Tagline text
draw.text((100, HEIGHT - 114), "Every step on Mars. Mapped. Measured. Mission-ready.", font=font_tagline, fill=(255, 255, 255, 255))

# Right feature chips
features = "Gale Crater 3D · Terrain Evidence Mask · MSL Curiosity Replay · Crewed Marswalks"
fw = draw.textlength(features, font=font_badge)
draw.text((WIDTH - fw - 80, HEIGHT - 108), features, font=font_badge, fill=(200, 200, 205, 255))

out_thumb = "demo-output/ANGARAK_DEMO_THUMBNAIL.png"
comp.convert("RGB").save(out_thumb, "PNG")
print(f"Thumbnail saved: {out_thumb}")
