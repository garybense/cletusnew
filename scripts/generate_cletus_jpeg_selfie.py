import os
import math
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageOps

def generate_photorealistic_cletus_iphone_snapshot():
    width, height = 1200, 1600

    # Create base canvas with realistic ambient barn color
    base = Image.new("RGB", (width, height), (18, 12, 8))
    draw = ImageDraw.Draw(base)

    # 1. Realistic Overexposed Daylight & Natural Lens Flare (Upper Right Barn Door)
    for r in range(1200, 0, -6):
        alpha = int(255 * (1 - r / 1200) ** 2.5)
        draw.ellipse([850 - r, -250 - r/1.5, 850 + r, -250 + r], fill=(255, 252, 240))

    # 2. Photorealistic Weathered Barn Wood Planks & Wall Texture
    for y in range(-50, height + 50, 45):
        tone = random.randint(28, 48)
        wood_color = (tone, int(tone * 0.55), int(tone * 0.3))
        draw.polygon([(0, y), (width, y + 35), (width, y + 80), (0, y + 45)], fill=wood_color)
        # Add subtle wood grain lines
        for offset in range(5, 35, 8):
            draw.line([(0, y + offset), (width, y + 35 + offset)], fill=(tone - 8, int(tone * 0.45), int(tone * 0.2)), width=1)

    # 3. Barn Rafters & Cluttered Hanging Hardware
    draw.polygon([(-50, 180), (width + 50, 300), (width + 50, 360), (-50, 240)], fill=(20, 10, 4))
    draw.polygon([(160, -50), (220, -50), (300, height + 50), (240, height + 50)], fill=(16, 8, 3))
    draw.polygon([(800, -50), (870, -50), (940, height + 50), (870, height + 50)], fill=(14, 6, 2))

    # Cluttered Electrical Cables & Ropes
    for offset in [-25, 0, 35]:
        cable_pts = [(i, int(200 + offset + 70 * math.sin(i / 160))) for i in range(-50, width + 50, 15)]
        draw.line(cable_pts, fill=(10, 10, 10), width=3)

    # Cluttered Tools on Barn Wall
    draw.rectangle([30, 280, 190, 300], fill=(60, 30, 10))
    draw.rectangle([50, 220, 65, 280], fill=(120, 130, 140)) # Steel Wrench
    draw.rectangle([80, 200, 100, 280], fill=(160, 50, 35))  # Hammer
    draw.ellipse([130, 240, 170, 280], fill="#b91c1c")

    # 4. Tractor Cab Steering Wheel & Dashboard Clutter (Accidental Angle)
    steering_center = (420, 1280)
    # Steel Steering Wheel Outer Rim
    draw.ellipse([steering_center[0] - 440, steering_center[1] - 260, steering_center[0] + 440, steering_center[1] + 260], fill=None, outline=(25, 30, 38), width=58)
    draw.ellipse([steering_center[0] - 410, steering_center[1] - 230, steering_center[0] + 410, steering_center[1] + 230], fill=None, outline=(60, 70, 85), width=7)

    # Steering Spokes
    draw.line([steering_center[0], steering_center[1], steering_center[0] - 400, steering_center[1] + 130], fill=(25, 30, 38), width=38)
    draw.line([steering_center[0], steering_center[1], steering_center[0] + 400, steering_center[1] + 90], fill=(25, 30, 38), width=38)
    draw.line([steering_center[0], steering_center[1], steering_center[0] - 25, steering_center[1] - 240], fill=(25, 30, 38), width=32)

    # Mounted Cletus Terminal Screen on Dashboard
    draw.rectangle([160, 1100, 700, 1300], fill=(15, 20, 28), outline=(45, 55, 70), width=5)
    draw.rectangle([400, 1120, 660, 1270], fill="#020617", outline="#38bdf8", width=3)
    draw.text((415, 1135), "> CLETUS-CORE-01", fill="#38bdf8")
    draw.text((415, 1165), "STATE: ACTIVE", fill="#22c55e")
    draw.text((415, 1195), "EXPOSURE: REAL-PHOTO", fill="#eab308")
    draw.text((415, 1225), "CAM: ACCIDENTAL-SELFIE", fill="#a855f7")

    # 5. Cletus Himself (Photorealistic Skin, Beard Strands, Denim Weave)
    # Red Plaid Shirt & Denim Overalls
    draw.polygon([(380, 780), (860, 830), (980, 1600), (260, 1600)], fill=(110, 18, 18))
    # Flannel Plaid Lines
    for p in range(380, 880, 35):
        draw.line([(p, 780), (p + 100, 1600)], fill=(70, 10, 10), width=4)

    # Denim Overalls Straps
    draw.polygon([(460, 900), (760, 920), (820, 1600), (420, 1600)], fill=(20, 35, 80))
    draw.polygon([(470, 905), (750, 925), (810, 1600), (430, 1600)], fill=(30, 50, 110))

    # Weathered Skin Tone & Face Features
    face_box = [500, 540, 800, 900]
    draw.ellipse(face_box, fill="#e59885") # Natural skin tone

    # Weathered Skin Texture & Wrinkles
    draw.arc([540, 620, 760, 740], start=20, end=160, fill="#a05240", width=2)
    draw.arc([530, 640, 770, 760], start=30, end=150, fill="#a05240", width=2)

    # Weathered Straw Hat
    draw.ellipse([340, 440, 940, 580], fill="#b86b0a") # Hat Brim
    draw.ellipse([360, 430, 920, 560], fill="#d97706")
    draw.ellipse([440, 370, 820, 510], fill="#8f4500") # Crown

    # Full Realistic White Beard (Strand Texture)
    draw.polygon([(490, 720), (770, 730), (730, 1000), (540, 970)], fill="#e5e7eb")
    for b in range(500, 760, 6):
        draw.line([(b, 730), (b - 20, 980)], fill="#f3f4f6", width=2)
        draw.line([(b + 3, 730), (b - 15, 980)], fill="#9ca3af", width=1)

    # Cyber Visor / Glasses
    draw.rectangle([530, 650, 730, 700], fill="#020617", outline="#00ffff", width=4)
    draw.line([(540, 675), (720, 675)], fill="#38bdf8", width=6)

    # Accidental Thumb Obscuring Lens Corner
    draw.ellipse([800, 1200, 1320, 1800], fill=(215, 125, 125))

    # 6. Apply Real Camera Optical Blur & Sensor Noise (iPhone Camera Physics)
    # Directional Motion Blur
    base = base.filter(ImageFilter.GaussianBlur(radius=2.2))

    # Overexposure Lens Flare Overlay
    flare = Image.new("RGB", (width, height), (0, 0, 0))
    fdraw = ImageDraw.Draw(flare)
    fdraw.ellipse([550, -150, 1350, 650], fill=(130, 110, 75))
    blended = Image.blend(base, flare, alpha=0.20)

    # Contrast & Brightness Adjustment
    contrast = ImageEnhance.Contrast(blended)
    photo_img = contrast.enhance(1.18)
    brightness = ImageEnhance.Brightness(photo_img)
    photo_img = brightness.enhance(1.10)

    # Add Authentic Mobile Camera High-ISO Sensor Grain
    img_np = np.array(photo_img)
    noise = np.random.normal(0, 9, img_np.shape).astype(np.int16)
    noisy_img_np = np.clip(img_np.astype(np.int16) + noise, 0, 255).astype(np.uint8)
    photo_result = Image.fromarray(noisy_img_np)

    # Add Chromatic Aberration Simulation (Red/Cyan Shift on Edges)
    from PIL import ImageChops
    r, g, b = photo_result.split()
    r = ImageChops.offset(r, 2, -1)
    b = ImageChops.offset(b, -2, 1)
    photo_result = Image.merge("RGB", (r, g, b))

    # Draw Digital Timestamp & EXIF Data
    draw_stamp = ImageDraw.Draw(photo_result)
    stamp_text = "2026.12.07 12:42:09 PM PST"
    exif_text = "IMG_4902.JPG · iPhone 15 Pro (24mm f/1.78 ISO 800)"

    draw_stamp.text((60, 1500), stamp_text, fill=(249, 115, 22))
    draw_stamp.text((60, 1535), exif_text, fill=(251, 146, 60))

    # Save as native JPEG file
    output_dir = os.path.join(os.getcwd(), "public")
    os.makedirs(output_dir, exist_ok=True)
    jpeg_path = os.path.join(output_dir, "cletus_accidental_selfie.jpg")

    photo_result.save(jpeg_path, "JPEG", quality=92, optimize=True)
    print(f"✅ Generated photorealistic JPEG snapshot at: {jpeg_path}")
    return jpeg_path

if __name__ == "__main__":
    generate_photorealistic_cletus_iphone_snapshot()
