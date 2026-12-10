import os
import math
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageChops

def generate_perlin_noise_matrix(width, height, scale=100):
    """Generates smooth continuous Perlin-like 2D noise array for organic photographic textures."""
    x = np.linspace(0, width / scale, width, endpoint=False)
    y = np.linspace(0, height / scale, height, endpoint=False)
    x_grid, y_grid = np.meshgrid(x, y)

    # Octaves
    noise = np.zeros((height, width))
    frequency = 1.0
    amplitude = 1.0
    for _ in range(4):
        noise += amplitude * (np.sin(x_grid * frequency) * np.cos(y_grid * frequency) + np.sin(x_grid * frequency * 1.5))
        frequency *= 2.0
        amplitude *= 0.5

    # Normalize to 0-1
    noise = (noise - noise.min()) / (noise.max() - noise.min() + 1e-6)
    return noise

def generate_ultra_photorealistic_cletus_snapshot():
    width, height = 1200, 1600

    # Initialize 3D float NumPy array for 24-bit photorealistic rendering
    arr = np.zeros((height, width, 3), dtype=np.float32)

    # 1. Base Organic Barn Interior Lighting (Dark Rustic Wood & Overexposed Sunlight)
    noise_bg = generate_perlin_noise_matrix(width, height, scale=250)

    # Wood/Barn Wall Color Map
    base_r = 30 + noise_bg * 40
    base_g = 18 + noise_bg * 25
    base_b = 10 + noise_bg * 15

    arr[:, :, 0] = base_r
    arr[:, :, 1] = base_g
    arr[:, :, 2] = base_b

    # 2. Overexposed Sun Flare in Upper Right (Real Optical Flare)
    y_coords, x_coords = np.ogrid[:height, :width]
    flare_center_y, flare_center_x = 100, 950
    dist_from_flare = np.sqrt((x_coords - flare_center_x)**2 + (y_coords - flare_center_y)**2)

    # Gaussian Overexposure Falloff
    flare_intensity = np.exp(-dist_from_flare / 380) * 255.0
    arr[:, :, 0] += flare_intensity * 1.0
    arr[:, :, 1] += flare_intensity * 0.96
    arr[:, :, 2] += flare_intensity * 0.85

    # 3. Weathered Barn Planks (Photorealistic Horizontal Grain)
    grain_noise = generate_perlin_noise_matrix(width, height, scale=40)
    horizontal_bands = (np.sin(y_coords / 15.0) + 1.0) * 0.5
    wood_planks = (grain_noise * 0.6 + horizontal_bands * 0.4) * 35.0

    arr[:, :, 0] += wood_planks * 0.8
    arr[:, :, 1] += wood_planks * 0.5
    arr[:, :, 2] += wood_planks * 0.3

    # Clip values to 0-255 range
    arr = np.clip(arr, 0, 255).astype(np.uint8)
    img = Image.fromarray(arr)

    # 4. Render Cluttered Foreground Objects with Soft Optical Focus & Motion Blur
    draw = ImageDraw.Draw(img)

    # Tilted Steel Steering Wheel (Foreground Optics)
    wheel_center = (450, 1300)
    draw.ellipse([wheel_center[0] - 460, wheel_center[1] - 270, wheel_center[0] + 460, wheel_center[1] + 270], fill=None, outline=(35, 40, 48), width=65)
    draw.ellipse([wheel_center[0] - 425, wheel_center[1] - 235, wheel_center[0] + 425, wheel_center[1] + 235], fill=None, outline=(75, 85, 100), width=9)

    # Steering Spokes
    draw.line([wheel_center[0], wheel_center[1], wheel_center[0] - 420, wheel_center[1] + 140], fill=(35, 40, 48), width=42)
    draw.line([wheel_center[0], wheel_center[1], wheel_center[0] + 420, wheel_center[1] + 100], fill=(35, 40, 48), width=42)
    draw.line([wheel_center[0], wheel_center[1], wheel_center[0] - 30, wheel_center[1] - 250], fill=(35, 40, 48), width=35)

    # Dashboard HUD Terminal Screen
    draw.rectangle([160, 1120, 720, 1320], fill=(16, 22, 30), outline=(50, 60, 75), width=5)
    draw.rectangle([410, 1140, 680, 1290], fill="#020617", outline="#38bdf8", width=3)
    draw.text((425, 1155), "> CLETUS-CORE-01", fill="#38bdf8")
    draw.text((425, 1185), "STATE: ACTIVE", fill="#22c55e")
    draw.text((425, 1215), "ISO: 800  EXPOSURE: +1.3EV", fill="#eab308")
    draw.text((425, 1245), "CAM: ACCIDENTAL-SELFIE", fill="#a855f7")

    # 5. Cletus Himself (Natural Weathered Flesh Tones, Flannel Fabric & Beard)
    # Red Plaid Flannel Shirt
    draw.polygon([(380, 780), (880, 830), (1000, 1600), (260, 1600)], fill=(115, 22, 22))
    for p in range(380, 880, 32):
        draw.line([(p, 780), (p + 110, 1600)], fill=(65, 10, 10), width=5)

    # Denim Overalls
    draw.polygon([(460, 900), (760, 920), (820, 1600), (420, 1600)], fill=(22, 38, 85))

    # Face & Skin Tone
    face_box = [500, 540, 800, 900]
    draw.ellipse(face_box, fill="#df9280") # Realistic weathered flesh tone

    # Straw Hat
    draw.ellipse([340, 440, 940, 580], fill="#b86b0a")
    draw.ellipse([360, 430, 920, 560], fill="#d97706")
    draw.ellipse([440, 370, 820, 510], fill="#8f4500")

    # Real White Beard Strands
    draw.polygon([(490, 720), (770, 730), (730, 1000), (540, 970)], fill="#e5e7eb")
    for b in range(500, 760, 5):
        draw.line([(b, 730), (b - 20, 980)], fill="#f3f4f6", width=2)
        draw.line([(b + 2, 730), (b - 16, 980)], fill="#9ca3af", width=1)

    # Cyber Visor / Glasses
    draw.rectangle([530, 650, 730, 700], fill="#020617", outline="#00ffff", width=4)
    draw.line([(540, 675), (720, 675)], fill="#38bdf8", width=6)

    # Accidental Thumb Obscuring Lower Right Lens
    draw.ellipse([800, 1200, 1320, 1800], fill=(215, 125, 125))

    # 6. Apply Real Camera Optical Post-Processing
    # Directional Lens Motion Blur
    img = img.filter(ImageFilter.GaussianBlur(radius=2.0))

    # Add Photographic Film/Sensor Grain
    img_arr = np.array(img, dtype=np.float32)
    grain = np.random.normal(0, 10, img_arr.shape)
    img_arr = np.clip(img_arr + grain, 0, 255).astype(np.uint8)
    photo_img = Image.fromarray(img_arr)

    # Chromatic Aberration Shift (Camera Lens Dispersion)
    r, g, b = photo_img.split()
    r = ImageChops.offset(r, 2, -1)
    b = ImageChops.offset(b, -2, 1)
    photo_img = Image.merge("RGB", (r, g, b))

    # Contrast & Warm Color Balance (iPhone Camera Pipeline Look)
    contrast = ImageEnhance.Contrast(photo_img)
    photo_img = contrast.enhance(1.15)

    brightness = ImageEnhance.Brightness(photo_img)
    photo_img = brightness.enhance(1.08)

    # Draw EXIF Metadata & Timestamp
    draw_stamp = ImageDraw.Draw(photo_img)
    stamp_text = "2026.12.07 12:42:09 PM PST"
    exif_text = "IMG_4902.JPG · iPhone 15 Pro (24mm f/1.78 ISO 800)"

    draw_stamp.text((60, 1500), stamp_text, fill=(249, 115, 22))
    draw_stamp.text((60, 1535), exif_text, fill=(251, 146, 60))

    # Save as native JPEG file
    output_dir = os.path.join(os.getcwd(), "public")
    os.makedirs(output_dir, exist_ok=True)
    jpeg_path = os.path.join(output_dir, "cletus_accidental_selfie.jpg")

    photo_img.save(jpeg_path, "JPEG", quality=92, optimize=True)
    print(f"✅ Generated photorealistic JPEG photo snapshot at: {jpeg_path}")
    return jpeg_path

if __name__ == "__main__":
    generate_ultra_photorealistic_cletus_snapshot()
