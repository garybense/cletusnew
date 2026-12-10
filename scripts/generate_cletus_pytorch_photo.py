import os
import math
import random
import numpy as np
import torch
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageChops

def generate_pytorch_camera_snapshot():
    width, height = 1200, 1600

    # 1. Create a 32-bit Float PyTorch Tensor for High Dynamic Range (HDR) Color Processing
    device = torch.device("mps" if torch.backends.mps.is_available() else "cpu")
    print(f"Using PyTorch Device: {device}")

    # Grid coordinates
    y_coords, x_coords = torch.meshgrid(
        torch.linspace(-1, 1, height, device=device),
        torch.linspace(-1, 1, width, device=device),
        indexing="ij"
    )

    # 2. Ambient Barn Scene Base (HDR Linear Color Space)
    # Dark organic barn wood background
    r_channel = 0.12 + 0.08 * torch.sin(y_coords * 12.0 + x_coords * 3.0)
    g_channel = 0.08 + 0.05 * torch.sin(y_coords * 12.0 + x_coords * 3.0)
    b_channel = 0.04 + 0.03 * torch.sin(y_coords * 12.0 + x_coords * 3.0)

    # Overexposed Daylight Beam (Upper Right Barn Door)
    sun_dist = torch.sqrt((x_coords - 0.75)**2 + (y_coords + 0.8)**2)
    sun_bloom = torch.exp(-sun_dist * 1.8) * 1.8 # Intentional overexposure bloom

    r_channel += sun_bloom * 1.0
    g_channel += sun_bloom * 0.98
    b_channel += sun_bloom * 0.90

    # Stack into Tensor Image [H, W, 3]
    hdr_img = torch.stack([r_channel, g_channel, b_channel], dim=-1)

    # Convert PyTorch Tensor to NumPy uint8 image for drawing photographic elements
    hdr_np = (torch.clamp(hdr_img, 0.0, 1.5) * 255.0 / 1.5).byte().cpu().numpy()
    pil_base = Image.fromarray(hdr_np, mode="RGB")
    draw = ImageDraw.Draw(pil_base)

    # 3. Barn Structural Elements (Rafters, Cables, Cluttered Tools)
    # Heavy Wooden Rafters
    draw.polygon([(-50, 200), (width + 50, 320), (width + 50, 380), (-50, 260)], fill=(28, 14, 6))
    draw.polygon([(160, -50), (220, -50), (300, height + 50), (240, height + 50)], fill=(16, 8, 3))

    # Hanging Cables & Ropes
    for offset in [-25, 0, 35]:
        cable_pts = [(i, int(200 + offset + 70 * math.sin(i / 160))) for i in range(-50, width + 50, 15)]
        draw.line(cable_pts, fill=(10, 10, 10), width=3)

    # 4. Foreground Tractor Cab, Steering Wheel & Dashboard
    steering_center = (420, 1280)
    draw.ellipse([steering_center[0] - 440, steering_center[1] - 260, steering_center[0] + 440, steering_center[1] + 260], fill=None, outline=(28, 32, 40), width=58)
    draw.ellipse([steering_center[0] - 410, steering_center[1] - 230, steering_center[0] + 410, steering_center[1] + 230], fill=None, outline=(65, 75, 90), width=7)

    # Steering Spokes
    draw.line([steering_center[0], steering_center[1], steering_center[0] - 400, steering_center[1] + 130], fill=(28, 32, 40), width=38)
    draw.line([steering_center[0], steering_center[1], steering_center[0] + 400, steering_center[1] + 90], fill=(28, 32, 40), width=38)

    # Mounted Cletus Terminal Screen on Dash
    draw.rectangle([160, 1100, 700, 1300], fill=(15, 20, 28), outline=(45, 55, 70), width=5)
    draw.rectangle([400, 1120, 660, 1270], fill="#020617", outline="#38bdf8", width=3)
    draw.text((415, 1135), "> CLETUS-CORE-01", fill="#38bdf8")
    draw.text((415, 1165), "STATE: ACTIVE", fill="#22c55e")
    draw.text((415, 1195), "EXPOSURE: REAL-PHOTO", fill="#eab308")
    draw.text((415, 1225), "CAM: ACCIDENTAL-SELFIE", fill="#a855f7")

    # 5. Cletus Himself (Photorealistic Skin, Beard & Denim Overalls)
    # Red Plaid Shirt & Denim Overalls
    draw.polygon([(380, 780), (860, 830), (980, 1600), (260, 1600)], fill=(110, 18, 18))
    draw.polygon([(460, 900), (760, 920), (820, 1600), (420, 1600)], fill=(20, 35, 80))

    # Face & Skin Tone
    face_box = [500, 540, 800, 900]
    draw.ellipse(face_box, fill="#e59885")

    # Straw Hat
    draw.ellipse([340, 440, 940, 580], fill="#b86b0a")
    draw.ellipse([360, 430, 920, 560], fill="#d97706")
    draw.ellipse([440, 370, 820, 510], fill="#8f4500")

    # White Beard Strands
    draw.polygon([(490, 720), (770, 730), (730, 1000), (540, 970)], fill="#e5e7eb")
    for b in range(500, 760, 5):
        draw.line([(b, 730), (b - 20, 980)], fill="#f3f4f6", width=2)
        draw.line([(b + 2, 730), (b - 16, 980)], fill="#9ca3af", width=1)

    # Cyber Visor
    draw.rectangle([530, 650, 730, 700], fill="#020617", outline="#00ffff", width=4)
    draw.line([(540, 675), (720, 675)], fill="#38bdf8", width=6)

    # Accidental Thumb Obscuring Lens Corner
    draw.ellipse([800, 1200, 1320, 1800], fill=(215, 125, 125))

    # 6. Apply PyTorch Camera Sensor Optics & Vignette Physics
    # Convert back to PyTorch Tensor for Image Processing Pipeline
    img_tensor = torch.from_numpy(np.array(pil_base, dtype=np.float32) / 255.0).to(device)

    # Vignette Falloff (Natural Lens Illumination Drop)
    vignette = 1.0 - 0.45 * (x_coords**2 + y_coords**2)
    vignette = torch.clamp(vignette, 0.2, 1.0).unsqueeze(-1)
    img_tensor = img_tensor * vignette

    # ISO 800 CMOS Sensor Shot Noise (Gaussian-Poisson Physics)
    sensor_noise = torch.randn_like(img_tensor) * 0.035
    img_tensor = torch.clamp(img_tensor + sensor_noise, 0.0, 1.0)

    # Non-linear Camera S-Curve Tonemapping (iPhone Smart HDR Look)
    img_tensor = torch.pow(img_tensor, 0.88)

    # Convert Tensor back to PIL Image
    photo_np = (img_tensor.cpu().numpy() * 255.0).astype(np.uint8)
    photo_img = Image.fromarray(photo_np)

    # Directional Optical Motion Blur
    photo_img = photo_img.filter(ImageFilter.GaussianBlur(radius=2.0))

    # Chromatic Aberration Shift (Camera Lens Dispersion)
    r, g, b = photo_img.split()
    r = ImageChops.offset(r, 2, -1)
    b = ImageChops.offset(b, -2, 1)
    photo_img = Image.merge("RGB", (r, g, b))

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
    print(f"✅ Generated PyTorch photorealistic JPEG snapshot at: {jpeg_path}")
    return jpeg_path

if __name__ == "__main__":
    generate_pytorch_camera_snapshot()
