# Muse Relay migration — verification

Migrated muse-chat, muse-image, muse-video from Muse2API to Muse Relay API v1 (OpenAPI 1.0.0).

## Scope

Shared standalone helpers bundled in each skill; config/env/.env, explicit model selection, synchronous image generate/edit, Relay conversations, asynchronous video generations/edits, result.urls downloads, task sidecar recovery. Unsupported legacy arguments removed; duration retained as an alias for seconds with Relay bounds.

## Evidence

Command: `python tests/muse-relay/test_relay.py`

These are local contract/unit checks exercising real parsers, validation, multipart serialization, file decoding/writes and terminal task handling. No mocked HTTP transport, no generated production media. The OpenAPI snapshot in tests/muse-relay/openapi.json was downloaded from https://muse-relay.lephuong.org/v1/openapi.json during this review. It is a documentation contract snapshot, not an integration server.

```text
test_all_help_and_removed_flags (__main__.RelayTests.test_all_help_and_removed_flags) ... ok
test_common_copies_identical (__main__.RelayTests.test_common_copies_identical) ... ok
test_endpoints (__main__.RelayTests.test_endpoints) ... ok
test_openapi_snapshot_contract (__main__.RelayTests.test_openapi_snapshot_contract) ... ok
test_prompt_bounds (__main__.RelayTests.test_prompt_bounds) ... ok
test_real_multipart (__main__.RelayTests.test_real_multipart) ... ok
test_save_all_base64_images (__main__.RelayTests.test_save_all_base64_images) ... ok
test_video_cli_and_terminal_logic (__main__.RelayTests.test_video_cli_and_terminal_logic) ... Task: job; lấy lại bằng status job
Task: job; lấy lại bằng status job
ok

----------------------------------------------------------------------
Ran 8 tests in 0.421s

OK
Đã lưu: C:\Users\Windows\AppData\Local\Temp\tmpmkx6mkuq\out_1.png (68 bytes)
Đã lưu: C:\Users\Windows\AppData\Local\Temp\tmpmkx6mkuq\out_2.png (68 bytes)
```

`python -m compileall -q skills/muse-chat/scripts skills/muse-image/scripts skills/muse-video/scripts` also completed successfully.

Initial test run exposed Windows cp1252 stdout failure; common helpers now configure UTF-8 and all 8 checks passed on rerun.

## Limits

No authenticated live generation/chat tested: endpoint/key/model not configured in this workspace. Python's normal TLS validation of the public relay reports CERTIFICATE_VERIFY_FAILED / certificate has expired. Documentation was retrieved without certificate validation only for inspection; production skill code preserves normal TLS verification. No content creation requests sent. Conversation responses are retained as JSON; group batches require explicit history inspection, not automatic polling. Migration intentionally replaces the old Muse2API protocol.
