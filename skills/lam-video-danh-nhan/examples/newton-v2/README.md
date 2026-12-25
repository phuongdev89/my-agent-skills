# Golden example Newton 74s v2

Mẫu gốc đã QA độc lập PASS ngày 24/12/2026: hình/diễn hoạt 8,0/10, âm thanh/kỹ thuật 8,5/10. Đây là chuẩn để Agent học cách biên đạo/code, không phải project one-click và không phải Newton full.

## File trong thư mục

- `beat-sheet.json` — 26 beat thật, verb thuộc registry 16, trigger/timing.
- `shots-v2.json` — `story/shots.json` schema v2 suy từ mẫu thật: segment_ids, props object, triggers occurrence, beats, layout clearance, music sections/drops, voice_hash.
- `contact-sheet-final.jpg` — contact sheet trích từ MP4 final đã QA.
- `qa-report.md` — số đo QA vòng 2 + ba polish phải áp từ đầu.
- `scene-polish-reference.js` — code mẫu chú thích: trigger không fallback, cổ áo dưới cằm, tay bà ngoại chạm vai/lớp sau đầu, kính lúp tránh text box, label trong top_label_zone.
- `validation/` — output chạy thật validator/asset audit/QA final + test âm tính khi nghiệm thu Skill v2.
- `polish-stills/` — stills/contact sheet render bằng code dùng chung mới để kiểm ba polish.

Spec tương ứng: `../../../kich-ban-danh-nhan/examples/newton/episode_spec.json` (25 segment mở đầu thật, ghi rõ scope excerpt).

## Bài học bắt buộc

1. Danh từ cụ thể phải đúng vật thể: farm → winter farmhouse, tea → tea table/cup, baby → swaddled baby, quart pot → metal quart pot.
2. Trigger lấy word boundary thật, đúng segment/occurrence; thiếu là FAIL.
3. Beat mở đầu trung bình 2–3,5s; idle khuếch đại nhưng không tính beat; không tĩnh >1,5s.
4. Voice đóng băng bằng hash trước biên đạo; pause đinh 0,55–0,75s.
5. BGM −20dB dưới voice, ducking 2–3dB, stem LUFS/TP trước mux, final −14 LUFS.
6. Mặt/miệng là vùng cấm che; cổ áo, tay, label, kính lúp đều có clearance đo được.
