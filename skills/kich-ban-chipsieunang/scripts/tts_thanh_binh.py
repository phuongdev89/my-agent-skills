"""Synthesize Vietnamese voiceover segments from 02-VOICE-*.txt using Vieneu-TTS."""

import argparse
import json
import re
import sys
import time
import wave
from pathlib import Path

import numpy as np

SR = 48000


def parse_voice_txt(voice_txt: Path) -> list[dict]:
    """Read 02-VOICE-*.txt lines, strip trailing '|' and quotes, and return segment metadata."""
    raw_lines = voice_txt.read_text(encoding="utf-8").splitlines()
    segments: list[dict] = []
    seg_id = 0

    for line_no, raw in enumerate(raw_lines, start=1):
        s = raw.strip()
        if not s:
            continue
        if s.endswith("|"):
            s = s[:-1].strip()
        if len(s) >= 2 and s[0] == '"' and s[-1] == '"':
            s = s[1:-1].strip()
        s = s.strip('"').strip()
        if not s:
            raise ValueError(f"Empty segment after cleanup at line {line_no}")

        seg_id += 1
        words = s.split()
        sub_sentences = [p.strip() for p in re.split(r"(?<=[.?!])\s+", s) if p.strip()]
        segments.append(
            {
                "id": seg_id,
                "text": s,
                "word_count": len(words),
                "char_count": len(s),
                "sub_sentences": sub_sentences,
            }
        )
    return segments


def slice_after_carrier_strict(
    wav: np.ndarray,
    sr: int = SR,
    min_sil_ms: int = 70,
    keep_lead_ms: int = 80,
    min_carrier_s: float = 0.06,
    max_carrier_s: float = 0.62,
    search_start_ms: int = 80,
    max_resume_s: float = 1.18,
):
    """Find the pause after the carrier phrase and slice cleanly before the target speech."""
    pcm = np.abs(wav)
    hop = int(sr * 0.01)  # 10ms
    win = int(sr * 0.02)  # 20ms
    if len(pcm) <= win + hop:
        return None, {"reason": "too_short"}

    env = np.array([np.max(pcm[i : i + win]) for i in range(0, len(pcm) - win, hop)])
    speech_idx = np.where(env > 0.025)[0]
    if len(speech_idx) == 0:
        return None, {"reason": "no_speech"}

    start_s = int(speech_idx[0])
    search_start = start_s + (search_start_ms // 10)
    search_end = min(len(env), int(max_resume_s / 0.01))
    min_frames = min_sil_ms // 10
    run = 0

    for j in range(search_start, search_end):
        if env[j] < 0.015:
            run += 1
        else:
            if run >= min_frames:
                carrier_end = j - run
                carrier_dur = (carrier_end - start_s) * 0.01
                pause_dur = run * 0.01
                resume_t = j * 0.01
                if carrier_dur < min_carrier_s or carrier_dur > max_carrier_s:
                    return None, {
                        "reason": "bad_carrier_dur",
                        "carrier_dur": round(carrier_dur, 2),
                        "pause_dur": round(pause_dur, 2),
                        "resume_t": round(resume_t, 2),
                    }
                cut_frame = max(0, j - (keep_lead_ms // 10))
                return wav[cut_frame * hop :], {
                    "carrier_dur": round(carrier_dur, 2),
                    "pause_dur": round(pause_dur, 2),
                    "resume_t": round(resume_t, 2),
                    "cut_t": round(cut_frame * 0.01, 2),
                }
            run = 0
    return None, {"reason": "no_pause_found"}


def postprocess_audio(wav: np.ndarray, sr: int = SR) -> np.ndarray:
    """Normalize peak headroom and apply 15ms fade-in/fade-out to prevent clicks."""
    audio = wav.astype(np.float32).copy()
    peak = float(np.max(np.abs(audio)))
    if peak > 0.97:
        audio *= 0.97 / peak
    fade_in_n = min(int(sr * 0.015), len(audio) // 4)
    fade_out_n = min(int(sr * 0.015), len(audio) // 4)
    if fade_in_n > 0:
        audio[:fade_in_n] *= np.linspace(0.0, 1.0, fade_in_n, dtype=np.float32)
    if fade_out_n > 0:
        audio[-fade_out_n:] *= np.linspace(1.0, 0.0, fade_out_n, dtype=np.float32)
    return audio


def audit_wav_file(path: Path, word_count: int) -> dict:
    """Inspect generated WAV file for format, pacing, clipping, and hard onsets."""
    with wave.open(str(path), "rb") as wf:
        channels = wf.getnchannels()
        rate = wf.getframerate()
        sampwidth = wf.getsampwidth()
        nframes = wf.getnframes()
        pcm = np.frombuffer(wf.readframes(nframes), dtype=np.int16)

    dur = round(len(pcm) / rate, 3) if rate > 0 else 0.0
    spw = round(dur / word_count, 3) if word_count > 0 else 0.0
    sample0 = int(pcm[0]) if len(pcm) > 0 else 0
    first50 = int(np.max(np.abs(pcm[: int(rate * 0.05)]))) if len(pcm) > 0 else 0
    clipped = int(np.sum(np.abs(pcm.astype(np.int32)) >= 32767))

    abs_pcm = np.abs(pcm.astype(np.int32))
    sil_run = 0
    hard_onsets = []
    win = int(rate * 0.05)
    for i in range(len(abs_pcm)):
        if abs_pcm[i] <= 50:
            sil_run += 1
        else:
            if sil_run >= win and abs_pcm[i] > 2000:
                hard_onsets.append((round(i / rate, 3), int(pcm[i])))
            sil_run = 0

    return {
        "channels": channels,
        "sample_rate": rate,
        "sampwidth": sampwidth,
        "duration_seconds": dur,
        "file_size_bytes": path.stat().st_size,
        "word_count": word_count,
        "sec_per_word": spw,
        "sample0": sample0,
        "first50ms_peak": first50,
        "clipped_samples": clipped,
        "hard_onsets_after_silence": hard_onsets,
    }


def is_valid_result(audit: dict, word_count: int) -> tuple[bool, str]:
    """Verify WAV meets quality thresholds (48kHz mono, no clicks/clipping, valid pacing)."""
    if audit["sample_rate"] != SR or audit["channels"] != 1:
        return False, "bad_format"
    if audit["first50ms_peak"] > 500:
        return False, f"high_first50:{audit['first50ms_peak']}"
    if audit["clipped_samples"] > 0:
        return False, f"clipped:{audit['clipped_samples']}"
    if len(audit["hard_onsets_after_silence"]) > 0:
        return False, f"hard_onsets:{audit['hard_onsets_after_silence']}"

    spw = audit["sec_per_word"]
    min_spw = 0.16
    if word_count <= 2:
        max_spw = 0.85
    elif word_count <= 6:
        max_spw = 0.52
    else:
        max_spw = 0.45
    if spw < min_spw or spw > max_spw:
        return False, f"bad_spw:{spw}"
    return True, "ok"


def _synthesize_pending(v, pending: list[dict], out_dir: Path, voice_name: str, batch_size: int, t_start: float):
    """Run Phase 1 batch synthesis and return (results_dict, retry_queue)."""
    results: dict[int, dict] = {}
    retry_queue: list[tuple[dict, str]] = []
    total_batches = (len(pending) + batch_size - 1) // batch_size

    for b_start in range(0, len(pending), batch_size):
        batch = pending[b_start : b_start + batch_size]
        texts = [f"Vâng, {s['text']}" for s in batch]
        bt0 = time.time()
        wavs = v.infer_batch(texts, voice=voice_name, max_chars=500, temperature=0.75)
        bt = time.time() - bt0
        batch_ok = 0

        for seg, w in zip(batch, wavs):
            sliced, meta = slice_after_carrier_strict(w)
            if sliced is None:
                retry_queue.append((seg, meta.get("reason", "slice_fail")))
                continue
            clean = postprocess_audio(sliced)
            out_path = out_dir / f"{seg['id']}.wav"
            v.save(clean, str(out_path))
            aud = audit_wav_file(out_path, seg["word_count"])
            ok, reason = is_valid_result(aud, seg["word_count"])
            if ok:
                results[seg["id"]] = {
                    "id": seg["id"],
                    "method": "batch_carrier_sliced",
                    "carrier_meta": meta,
                    **aud,
                }
                batch_ok += 1
            else:
                out_path.unlink(missing_ok=True)
                retry_queue.append((seg, reason))

        print(
            f"[Batch {b_start // batch_size + 1}/{total_batches}] "
            f"size={len(batch)} ok={batch_ok}/{len(batch)} time={bt:.1f}s elapsed={time.time() - t_start:.1f}s",
            flush=True,
        )

    return results, retry_queue


def _run_retries(v, retry_queue: list[tuple[dict, str]], out_dir: Path, voice_name: str) -> tuple[dict[int, dict], list[dict]]:
    """Run Phase 2 fallback strategies for any segments that failed batch synthesis."""
    solved_results: dict[int, dict] = {}
    still_failed: list[dict] = []

    for seg, init_reason in retry_queue:
        sid = seg["id"]
        wc = seg["word_count"]
        solved = False

        # Attempts 1..4: single inference with varied temperatures and pause thresholds
        for temp, min_sil in ((0.72, 60), (0.78, 60), (0.70, 50), (0.80, 50)):
            w = v.infer(text=f"Vâng, {seg['text']}", voice=voice_name, max_chars=500, temperature=temp)
            sliced, meta = slice_after_carrier_strict(w, min_sil_ms=min_sil, keep_lead_ms=80)
            if sliced is not None:
                clean = postprocess_audio(sliced)
                out_path = out_dir / f"{sid}.wav"
                v.save(clean, str(out_path))
                aud = audit_wav_file(out_path, wc)
                ok, _ = is_valid_result(aud, wc)
                if ok:
                    solved_results[sid] = {
                        "id": sid,
                        "method": f"retry_carrier_t{temp}",
                        "init_reason": init_reason,
                        "carrier_meta": meta,
                        **aud,
                    }
                    solved = True
                    print(f"  Retry OK ID {sid} via single t={temp} (was {init_reason})", flush=True)
                    break
                out_path.unlink(missing_ok=True)

        # Attempt 5: split multi-sentence segment and join with 0.35s silence
        if not solved and len(seg["sub_sentences"]) > 1:
            parts = []
            all_parts_ok = True
            for sub in seg["sub_sentences"]:
                sub_ok = False
                for temp in (0.75, 0.72, 0.78):
                    w = v.infer(text=f"Vâng, {sub}", voice=voice_name, max_chars=500, temperature=temp)
                    sliced, _ = slice_after_carrier_strict(w, min_sil_ms=60, keep_lead_ms=80)
                    if sliced is not None:
                        sub_clean = postprocess_audio(sliced)
                        sub_dur = len(sub_clean) / SR
                        sub_wc = len(sub.split())
                        sub_max_spw = 0.85 if sub_wc <= 2 else 0.55
                        if 0.14 <= (sub_dur / max(1, sub_wc)) <= sub_max_spw:
                            parts.append(sub_clean)
                            sub_ok = True
                            break
                if not sub_ok:
                    all_parts_ok = False
                    break

            if all_parts_ok and parts:
                joined = []
                for pi, part in enumerate(parts):
                    joined.append(part)
                    if pi < len(parts) - 1:
                        joined.append(np.zeros(int(SR * 0.35), dtype=np.float32))
                full_audio = postprocess_audio(np.concatenate(joined))
                out_path = out_dir / f"{sid}.wav"
                v.save(full_audio, str(out_path))
                aud = audit_wav_file(out_path, wc)
                ok, _ = is_valid_result(aud, wc)
                if ok:
                    solved_results[sid] = {
                        "id": sid,
                        "method": "retry_split_subsentences",
                        "init_reason": init_reason,
                        **aud,
                    }
                    solved = True
                    print(f"  Retry OK ID {sid} via split subsentences", flush=True)
                else:
                    out_path.unlink(missing_ok=True)

        # Attempt 6: longer "À vâng, " carrier phrase
        if not solved:
            for temp in (0.75, 0.72):
                w = v.infer(text=f"À vâng, {seg['text']}", voice=voice_name, max_chars=500, temperature=temp)
                sliced, meta = slice_after_carrier_strict(
                    w,
                    min_sil_ms=60,
                    keep_lead_ms=80,
                    min_carrier_s=0.14,
                    max_carrier_s=0.85,
                    search_start_ms=140,
                    max_resume_s=1.40,
                )
                if sliced is not None:
                    clean = postprocess_audio(sliced)
                    out_path = out_dir / f"{sid}.wav"
                    v.save(clean, str(out_path))
                    aud = audit_wav_file(out_path, wc)
                    ok, _ = is_valid_result(aud, wc)
                    if ok:
                        solved_results[sid] = {
                            "id": sid,
                            "method": f"retry_a_vang_t{temp}",
                            "init_reason": init_reason,
                            "carrier_meta": meta,
                            **aud,
                        }
                        solved = True
                        print(f"  Retry OK ID {sid} via 'À vâng,'", flush=True)
                        break
                    out_path.unlink(missing_ok=True)

        if not solved:
            still_failed.append({"id": sid, "init_reason": init_reason, "text": seg["text"]})
            print(f"  FAILED ID {sid}: {init_reason}", flush=True)

    return solved_results, still_failed


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")

    parser = argparse.ArgumentParser(description="Synthesize 02-VOICE-*.txt segments with Vieneu-TTS.")
    parser.add_argument("--voice-txt", required=True, help="Path to 02-VOICE-*.txt")
    parser.add_argument("--out-dir", required=True, help="Output directory for 1.wav, 2.wav... and _audit.json")
    parser.add_argument("--voice", default="Thanh Bình", help="Vieneu voice name (default: Thanh Bình)")
    parser.add_argument("--batch-size", type=int, default=12, help="Batch size for infer_batch (default: 12)")
    args = parser.parse_args()

    voice_txt = Path(args.voice_txt)
    out_dir = Path(args.out_dir)
    if not voice_txt.is_file():
        print(f"Error: voice file not found: {voice_txt}", file=sys.stderr)
        return 1
    if args.batch_size < 1:
        print("Error: --batch-size must be >= 1", file=sys.stderr)
        return 1

    segments = parse_voice_txt(voice_txt)
    if not segments:
        print(f"Error: no segments found in {voice_txt}", file=sys.stderr)
        return 1

    out_dir.mkdir(parents=True, exist_ok=True)
    t_start = time.time()

    results: dict[int, dict] = {}
    pending: list[dict] = []
    for seg in segments:
        out_path = out_dir / f"{seg['id']}.wav"
        if out_path.exists():
            try:
                aud = audit_wav_file(out_path, seg["word_count"])
                ok, _ = is_valid_result(aud, seg["word_count"])
                if ok:
                    results[seg["id"]] = {"id": seg["id"], "method": "existing_valid", **aud}
                    continue
            except Exception:
                pass
        pending.append(seg)

    print(
        f"Total segments: {len(segments)} | Reused valid: {len(results)} | Pending: {len(pending)}",
        flush=True,
    )

    still_failed: list[dict] = []
    if pending:
        from vieneu import Vieneu

        print(f"Initializing Vieneu (voice={args.voice})...", flush=True)
        v = Vieneu()
        print(f"Vieneu initialized in {time.time() - t_start:.2f}s", flush=True)

        batch_results, retry_queue = _synthesize_pending(
            v, pending, out_dir, args.voice, args.batch_size, t_start
        )
        results.update(batch_results)

        if retry_queue:
            print(f"Retry queue size: {len(retry_queue)}", flush=True)
            retry_results, still_failed = _run_retries(v, retry_queue, out_dir, args.voice)
            results.update(retry_results)

    ordered = [results[i] for i in sorted(results.keys())]
    durs = [r["duration_seconds"] for r in ordered]
    spws = [r["sec_per_word"] for r in ordered]
    peaks50 = [r["first50ms_peak"] for r in ordered]
    total_dur = round(sum(durs), 2)

    summary = {
        "voice_txt": str(voice_txt),
        "out_dir": str(out_dir),
        "voice": args.voice,
        "total_segments_expected": len(segments),
        "total_files_generated": len(ordered),
        "failed_count": len(still_failed),
        "failed_items": still_failed,
        "total_duration_seconds": total_dur,
        "total_duration_minutes": round(total_dur / 60.0, 2),
        "duration_min": min(durs) if durs else 0,
        "duration_max": max(durs) if durs else 0,
        "duration_avg": round(sum(durs) / len(durs), 3) if durs else 0,
        "sec_per_word_min": min(spws) if spws else 0,
        "sec_per_word_max": max(spws) if spws else 0,
        "sec_per_word_avg": round(sum(spws) / len(spws), 3) if spws else 0,
        "max_first50ms_peak": max(peaks50) if peaks50 else 0,
        "total_clipped_samples": sum(r["clipped_samples"] for r in ordered),
        "total_hard_onsets": sum(len(r["hard_onsets_after_silence"]) for r in ordered),
        "elapsed_seconds": round(time.time() - t_start, 2),
    }
    report = {"summary": summary, "segments": ordered}
    (out_dir / "_audit.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print("SUMMARY:", json.dumps(summary, ensure_ascii=False, indent=2), flush=True)
    return 1 if still_failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
