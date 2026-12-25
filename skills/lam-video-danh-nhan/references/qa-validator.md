# QA và validator v2

## Lệnh chuẩn

```bash
python kit/tools/validate_episode.py --spec episode_spec.json --shots story/shots.json \
  --words timeline/words.json --voice-file timeline/voice.wav \
  --catalog kit/packs/danhnhan/asset_catalog.json --report build/validate
python kit/tools/asset_audit.py --spec episode_spec.json --shots story/shots.json \
  --catalog kit/packs/danhnhan/asset_catalog.json --report build/asset-audit
python kit/tools/qa_final.py --video out/final.mp4 --report build/qa-final \
  --contact-sheet build/contact-sheet-final.jpg
```

Mọi tool có `--help`, exit `0` PASS, `1` FAIL kiểm chứng, `2` lỗi đầu vào/công cụ. Báo cáo Markdown + JSON.

## Validator bắt buộc bắt

- Schema spec/shots, segment id, fact tier/source, cast/era/thumbnail/Short hooks.
- Trigger tồn tại đúng segment, đúng occurrence, khớp word boundary và nằm trong shot; `t_local = t_abs - shot.start`.
- `visual_requirements` được phủ bởi prop/asset trong shot chứa segment; forbidden substitute xuất hiện là FAIL.
- Beat verb thuộc registry 16; mật độ mở đầu/thân bài; khoảng trống beat bất thường.
- `voice_hash` khớp voice file/manifest khi được cung cấp.
- Safe-zone/clearance khi layout khai báo đủ: collar dưới cằm, tay không giao head_box mở rộng, label trên đỉnh đầu ≥24px, magnifier không đè text box.
- Test âm tính định kỳ: đổi trigger thành từ không có trong câu phải FAIL; asset thiếu/forbidden substitute phải bị báo. Không fallback.

## QA file final

`qa_final.py` đo ffprobe, resolution/bitrate/duration, pixel diff ở 480×270/12fps, % frame gần tĩnh, đoạn tĩnh dài nhất, silence, LUFS/true peak, contact sheet. Ngưỡng mặc định: 1920×1080, video ≥4 Mbps, đoạn gần tĩnh ≤1,5s, final −14±0,7 LUFS, true peak ≤−1,5 dBTP. Số đo không thay việc mở frame bằng vision và nghe audio: chữ đè mặt, asset sai nghĩa, phát âm sai vẫn phải soi/nghe thật.
