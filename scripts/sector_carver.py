#!/usr/bin/env python3
"""
Raw Sector Carver & File Recovery Utility
Scans raw unallocated disk sectors for file headers (JPEG, PNG, PDF, ZIP, MP3, WAV, MP4)
and extracts recovered files live to ~/Downloads/stuff/
"""
import os
import sys
import re
import time

TARGET_DIR = os.path.expanduser("~/Downloads/stuff")
os.makedirs(TARGET_DIR, exist_ok=True)

# Common File Header Signatures (Magic Bytes)
MAGIC_SIGNATURES = [
    (b"\xFF\xD8\xFF", "jpg", "JPEG Image"),
    (b"\x89PNG\x0D\x0A\x1A\x0A", "png", "PNG Image"),
    (b"%PDF-", "pdf", "PDF Document"),
    (b"PK\x03\x04", "zip", "ZIP Archive / Office Doc"),
    (b"ID3", "mp3", "MP3 Audio (ID3)"),
    (b"RIFF", "wav", "WAV Audio / RIFF"),
    (b"ftyp", "mp4", "MP4 / MOV Video"),
]

def scan_disk_sectors(disk_device, sector_size=512, max_sectors=100000):
    print(f"=== STARTING RAW SECTOR SCAN ON {disk_device} ===")
    print(f"Sector Size: {sector_size} bytes | Output Directory: {TARGET_DIR}")

    try:
        f = open(disk_device, "rb")
    except PermissionError:
        print(f"❌ PERMISSION DENIED accessing {disk_device}.")
        print("macOS requires sudo or Full Disk Access permissions to read raw disk devices.")
        print(f"Run this script in Terminal: sudo python3 {__file__} {disk_device}")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Failed to open device {disk_device}: {e}")
        sys.exit(1)

    recovered_count = 0
    t0 = time.time()

    for sector_idx in range(max_sectors):
        try:
            chunk = f.read(sector_size)
            if not chunk:
                break

            for sig, ext, label in MAGIC_SIGNATURES:
                if sig in chunk:
                    offset = sector_idx * sector_size + chunk.find(sig)
                    out_filename = f"recovered_sec{sector_idx}_{offset}.{ext}"
                    out_path = os.path.join(TARGET_DIR, out_filename)

                    # Extract block
                    f.seek(offset)
                    data_block = f.read(65536) # Extract 64KB block
                    f.seek((sector_idx + 1) * sector_size)

                    with open(out_path, "wb") as out_f:
                        out_f.write(data_block)

                    recovered_count += 1
                    print(f"  [+] SECTOR {sector_idx} (Offset {offset}): Discovered {label} -> Saved {out_filename}")

        except Exception as err:
            print(f"  [!] Error reading sector {sector_idx}: {err}")
            break

        if sector_idx % 10000 == 0 and sector_idx > 0:
            elapsed = time.time() - t0
            print(f"  Progress: Scanned {sector_idx} sectors in {elapsed:.1f}s | Recovered: {recovered_count} files")

    f.close()
    print(f"\n=== SECTOR SCAN COMPLETE ===")
    print(f"Total Sectors Scanned: {sector_idx}")
    print(f"Total Files Recovered to {TARGET_DIR}: {recovered_count}")

if __name__ == "__main__":
    device = sys.argv[1] if len(sys.argv) > 1 else "/dev/rdisk4"
    scan_disk_sectors(device)
