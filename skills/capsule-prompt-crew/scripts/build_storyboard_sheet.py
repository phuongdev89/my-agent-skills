#!/usr/bin/env python3
"""Ghép toàn bộ cặp ảnh First/Last Frame (và Cover nếu có) thành Storyboard Preview rõ nét để Chủ QA thủ công."""

from __future__ import annotations

import argparse
import os
import re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont


def _load_font(size: int) -> ImageFont.ImageFont:
    candidates: list[str | Path] = []
    windir = os.environ.get("WINDIR")
    if windir:
        candidates.extend([Path(windir) / "Fonts" / "arialbd.ttf", Path(windir) / "Fonts" / "segoeui.ttf"])
    candidates.extend(["arial.ttf", "DejaVuSans-Bold.ttf"])
    for candidate in candidates:
        try:
            return ImageFont.truetype(str(candidate), size)
        except OSError:
            continue
    return ImageFont.load_default()


def _discover_shots(frames_dir: Path) -> list[tuple[int, Path | None, Path | None]]:
    buckets: dict[int, dict[str, Path]] = {}
    for p in sorted(frames_dir.iterdir()):
        if not p.is_file():
            continue
        m = re.match(r"shot_(\d+)_(first|last)\.(png|jpg|jpeg|webp)$", p.name, re.IGNORECASE)
        if not m:
            continue
        idx = int(m.group(1))
        kind = m.group(2).lower()
        buckets.setdefault(idx, {})[kind] = p
    return [(idx, buckets[idx].get("first"), buckets[idx].get("last")) for idx in sorted(buckets)]


def _fit_cell(img_path: Path | None, cell_w: int, cell_h: int, label: str, font: ImageFont.ImageFont) -> Image.Image:
    cell = Image.new("RGB", (cell_w, cell_h), (24, 26, 32))
    draw = ImageDraw.Draw(cell)
    bar_h = 34
    if img_path and img_path.exists():
        with Image.open(img_path) as im:
            im = im.convert("RGB")
            avail_h = cell_h - bar_h
            scale = min(cell_w / im.width, avail_h / im.height)
            nw, nh = max(1, int(im.width * scale)), max(1, int(im.height * scale))
            resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
            ox = (cell_w - nw) // 2
            oy = bar_h + (avail_h - nh) // 2
            cell.paste(resized, (ox, oy))
    else:
        draw.text((cell_w // 4, cell_h // 2), "MISSING", fill=(235, 95, 95), font=font)

    draw.rectangle([(0, 0), (cell_w, bar_h)], fill=(15, 18, 24))
    draw.text((10, 7), label, fill=(240, 244, 248), font=font)
    return cell


def build_sheets(
    frames_dir: Path,
    out_path: Path,
    cell_width: int = 360,
    shots_per_page: int = 6,
    cols_per_row: int = 2,
) -> list[Path]:
    """Ghép thành 1 hoặc nhiều trang PNG/JPG (mặc định 2 cặp Shot mỗi hàng -> 4 ô ngang: S1 First|Last, S2 First|Last)."""
    shots = _discover_shots(frames_dir)
    if not shots:
        raise SystemExit(f"Không tìm thấy shot_XX_first/last trong: {frames_dir}")

    # Probe aspect ratio from first existing image
    aspect = 16 / 9
    for _, ff, lf in shots:
        ref = ff or lf
        if ref and ref.exists():
            with Image.open(ref) as im:
                aspect = im.height / max(1, im.width)
            break

    cell_w = cell_width
    cell_h = int(cell_w * aspect) + 34
    pair_gap = 18
    row_gap = 18
    pad = 20
    pair_w = cell_w * 2 + 6
    page_w = pad * 2 + cols_per_row * pair_w + (cols_per_row - 1) * pair_gap
    font = _load_font(18)

    out_files: list[Path] = []
    out_path.parent.mkdir(parents=True, exist_ok=True)
    pages = [shots[i : i + shots_per_page] for i in range(0, len(shots), shots_per_page)]
    total_pages = len(pages)

    for pi, page_shots in enumerate(pages, start=1):
        rows = (len(page_shots) + cols_per_row - 1) // cols_per_row
        header_h = 44
        page_h = pad * 2 + header_h + rows * cell_h + (rows - 1) * row_gap
        canvas = Image.new("RGB", (page_w, page_h), (12, 13, 17))
        draw = ImageDraw.Draw(canvas)
        title = f"STORYBOARD PREVIEW — Page {pi}/{total_pages} (Shots {page_shots[0][0]:02d}..{page_shots[-1][0]:02d})"
        draw.text((pad, 14), title, fill=(255, 220, 120), font=font)

        for idx_in_page, (shot_num, ff, lf) in enumerate(page_shots):
            r = idx_in_page // cols_per_row
            c = idx_in_page % cols_per_row
            x0 = pad + c * (pair_w + pair_gap)
            y0 = pad + header_h + r * (cell_h + row_gap)
            ff_cell = _fit_cell(ff, cell_w, cell_h, f"SHOT {shot_num:02d} — FIRST", font)
            lf_cell = _fit_cell(lf, cell_w, cell_h, f"SHOT {shot_num:02d} — LAST", font)
            canvas.paste(ff_cell, (x0, y0))
            canvas.paste(lf_cell, (x0 + cell_w + 6, y0))

        target = out_path if total_pages == 1 else out_path.with_name(f"{out_path.stem}_p{pi}{out_path.suffix}")
        canvas.save(target, quality=90)
        out_files.append(target)

    return out_files


def main() -> None:
    parser = argparse.ArgumentParser(description="Ghép storyboard preview đủ First/Last Frame để QA thủ công.")
    parser.add_argument("--frames-dir", required=True, help="Thư mục chứa shot_XX_first.* và shot_XX_last.*")
    parser.add_argument("--out", required=True, help="Đường dẫn file ảnh storyboard đầu ra (ví dụ storyboard_preview.jpg)")
    parser.add_argument("--cell-width", type=int, default=360, help="Chiều rộng mỗi ô frame (px)")
    parser.add_argument("--shots-per-page", type=int, default=6, help="Số shot tối đa trên mỗi trang")
    parser.add_argument("--cols-per-row", type=int, default=2, help="Số cặp shot trên 1 hàng")
    args = parser.parse_args()

    files = build_sheets(
        frames_dir=Path(args.frames_dir),
        out_path=Path(args.out),
        cell_width=args.cell_width,
        shots_per_page=args.shots_per_page,
        cols_per_row=args.cols_per_row,
    )
    for f in files:
        print(f)


if __name__ == "__main__":
    main()
