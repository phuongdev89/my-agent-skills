# QA report — Newton sample 74s v2 (golden example)

Video gốc: `newton-sample-74s-v2-1080p.mp4`, 74,79s, 1920×1080, 24fps, video 6,46 Mbps.
SHA-256 video đã QA: `96f5a1f711f4412f634f30a6d9ec8bd3ef333ef6c0f97bd4cff78dce0a6d4c96`.

## Kết quả QA vòng 2 độc lập

- **PASS**, đạt chuẩn mẫu gốc YouTube. Hình/diễn hoạt **8,0/10**; âm thanh/kỹ thuật **8,5/10**.
- 26 visual beat / 12 shot; 59 trigger khớp word boundary thật.
- Pixel diff 12fps: mean 3,250; 0,67% frame dưới ngưỡng 0,5; đoạn tĩnh dài nhất 0,25s.
- Audio −14,0 LUFS, LRA 2,3 LU, true peak −3,3 dBFS theo đo độc lập.
- Stem: voice −16,0 LUFS, BGM −36,0 LUFS (−20,0dB dưới voice), SFX −23,58 LUFS; ducking đo khoảng 2,31dB.
- Pause nhấn thiết kế 0,70s sau “No bonk.”, “He did.”, “Imagine that.”, “Trust no one.”
- Whisper nhận đúng “fit inside a quart pot”; “Woolsthorpe” trôi chảy, không méo/ngắt.

## Ba polish đã đưa vào Skill/code dùng chung

1. Cổ áo mục sư: tab trắng hạ xuống `collar_top_y >= chin_y + 0,01h`, không còn giống răng thỏ.
2. Tay bà ngoại: endpoint `shoulder_anchor`, vẽ lớp sau đầu, không che miệng/mặt bé.
3. Kính lúp/label: magnifier tránh text box `GRUDGES`; `CHECK EVERYTHING` dùng top_label_zone, đáy label cao hơn đỉnh đầu ≥24px.

Stills kiểm chứng code mới nằm ở `polish-stills/` sau khi chạy nghiệm thu Skill v2.
