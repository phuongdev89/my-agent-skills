# `episode_spec.json` — hợp đồng bàn giao kịch bản → video (v2)

`episode_spec.json` là **đầu ra bắt buộc** của `/kich-ban-danh-nhan` và **đầu vào bắt buộc** của `/lam-video-danh-nhan`. Nó không thay `01-SCRIPT`, `02-VOICE`, `02-VOICE-TRON`, `03-HINH`, `05-TIEU-DE`: file người đọc giữ mạch kể và lý do biên tập; JSON khóa dữ kiện, danh từ phải vẽ, phát âm, nhạc và beat để Agent/tool kiểm máy được. Skill không phải ứng dụng one-click: Agent dùng asset/template có sẵn, tự code phần thiếu theo `hop-dong-canh.md`, rồi validator bắt lỗi.

Ví dụ hợp lệ: `examples/newton/episode_spec.json` (chỉ mở đầu Newton 74,79 giây thật; trường `scope` ghi rõ không phải full episode).

## Schema tối thiểu

```json
{
  "schema_version": "2.0",
  "episode_id": "newton-apple",
  "scope": "full episode | excerpt: ...",
  "language": "en",
  "title_candidates": ["..."],
  "era_pack": {"primary": "england_17c", "secondary": ["garden", "wood_room"]},
  "cast": [{
    "id": "newton", "identity": "...", "palette": ["#5b3a6e"], "markers": ["centre-parted waves"],
    "age_states": [{"id": "kid", "preset": "kidHero"}, {"id": "young", "preset": "newtonYoung"}]
  }],
  "sources": {"source_id": {"title": "...", "url": "https://..."}},
  "segments": [{
    "id": "seg-001", "chapter": "hook", "text": "The apple never fell on Newton's head.",
    "fact_tier": "certain | anecdote | disputed | interpretation",
    "source_refs": ["source_id"], "pause_after_ms": 400,
    "music": {"mood": "suspense", "drop_after": false},
    "visual_requirements": [{
      "noun": "apple", "asset_id": "apple", "required": true,
      "action": "falls beside the head, never on it",
      "forbidden_substitutes": ["apple_on_head"]
    }],
    "pronunciation_watch": [{"word": "Woolsthorpe", "ipa": "ˈwʊl.sthɔːp", "tts_text": "Woolsthorpe", "accept_asr": ["Woolsthorpe", "Wulsthorpe"]}],
    "beat_hints": [{"verb": "drop_gravity", "trigger_word": "fell", "occurrence": 1}]
  }],
  "thumbnail_concepts": [{"id": "thumb-a", "text": "IT NEVER HIT HIM!", "layout": "...", "check_sizes_px": [[168,94],[320,180]]}],
  "short_hooks": [{"id": "short-a", "segment_range": ["seg-001", "seg-007"], "hook": "..."}]
}
```

## Luật cứng

- `segment.id` duy nhất, ổn định; sửa lời sau Voice Freeze phải tạo voice mới, `voice_hash` mới và retime toàn bộ.
- Mỗi segment 1–2 câu, ≤30 từ nếu có thể. `pause_after_ms`: thường 250–550; câu đinh nhấn **550–750**.
- `fact_tier` bắt buộc. Giai thoại không được ghi `certain`; câu diễn giải tính cách ghi `interpretation`, không giả danh dữ kiện.
- `visual_requirements` khai **danh từ cụ thể trong lời** → `asset_id` đúng vật thể + hành động + vật thay thế cấm. “Farm” là `winter_farmhouse`, không phải `castle`; “tea” là bàn trà/ấm/tách, không phải đèn lồng/khối vàng; “baby” là `swaddled_baby`, không phải người lớn thu nhỏ.
- `beat_hints.verb` chỉ dùng 16 verb trong `lam-video-danh-nhan/references/hop-dong-canh.md`. `trigger_word` phải có thật trong `text`; `occurrence` đếm từ 1 trong segment.
- `pronunciation_watch.tts_text` chỉ đổi cách TTS đọc; `text`, phụ đề và chữ trên hình giữ chính tả gốc. `accept_asr` ghi các dạng ASR chấp nhận được, không dùng để che phát âm sai thật.
- `short_hooks` dùng `segment_range`, không dùng timestamp trước khi voice đóng băng.
- Thumbnail concept phải kiểm ở **168×94** và **320×180**.
- Không bịa segment để “đủ full”: excerpt phải ghi `scope`; full episode phải khớp từng chữ với 01/02.
