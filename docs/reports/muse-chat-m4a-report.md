# Muse Chat m4a migration

Only muse-chat source and installed copy were migrated. All muse-image/muse-video source file SHA-256 hashes matched before/after. Existing common Relay regression tests now import the unchanged image helper rather than assuming chat shares the same protocol.

Changes: remove conversation routing; explicit model; JSON chat completions; saved Idempotency-Key before request; chat-specific endpoint/key config to avoid changing image/video; .env adds MUSE_CHAT_ENDPOINT_URL and blank MUSE_CHAT_API_KEY without changing shared values. Prompt validation no longer imposes undocumented 4000-char limit. README and skill instructions updated.

Public m4a OpenAPI was retrieved normally from http://192.168.10.132:55000/v1/openapi.json?transport=m4a and retained as tests/muse-chat-m4a/openapi.json.

## Validation

Commands: python tests/muse-chat-m4a/test_m4a.py; python tests/muse-relay/test_relay.py; compileall; git diff --check. Real config persistence, CLI, validation, multipart, decoding/file writes and OpenAPI contract tested; no mocked server. No authenticated chat sent, so live response behavior remains unverified.

```text
test_cli (__main__.M4ATests.test_cli) ... ok

test_invalid_idempotency_rejected_before_transport (__main__.M4ATests.test_invalid_idempotency_rejected_before_transport) ... ok

test_model_required_and_prompt (__main__.M4ATests.test_model_required_and_prompt) ... ok

test_real_config_chat_isolation (__main__.M4ATests.test_real_config_chat_isolation) ... ok

test_schema (__main__.M4ATests.test_schema) ... ok



----------------------------------------------------------------------

Ran 5 tests in 0.211s



OK


```

```text
test_all_help_and_removed_flags (__main__.RelayTests.test_all_help_and_removed_flags) ... ok

test_common_copies_identical (__main__.RelayTests.test_common_copies_identical) ... ok

test_endpoints (__main__.RelayTests.test_endpoints) ... ok

test_openapi_snapshot_contract (__main__.RelayTests.test_openapi_snapshot_contract) ... ok

test_prompt_bounds (__main__.RelayTests.test_prompt_bounds) ... ok

test_real_multipart (__main__.RelayTests.test_real_multipart) ... ok

test_save_all_base64_images (__main__.RelayTests.test_save_all_base64_images) ... ok

test_video_cli_and_terminal_logic (__main__.RelayTests.test_video_cli_and_terminal_logic) ... Task: job; lấy lại bằng status job

Đã lưu: C:\Users\Windows\AppData\Local\Temp\tmph0wxdpb5\out_1.png (68 bytes)

Đã lưu: C:\Users\Windows\AppData\Local\Temp\tmph0wxdpb5\out_2.png (68 bytes)

Task: job; lấy lại bằng status job

ok



----------------------------------------------------------------------

Ran 8 tests in 0.468s



OK


```
## Correction: shared configuration

Per user instruction, muse-chat now resolves endpoint/key exclusively from shared config endpoint/api_key, then MUSE_ENDPOINT_URL/MUSE_API_KEY (environment or .env). config set writes shared fields. Removed MUSE_CHAT_ENDPOINT_URL and MUSE_CHAT_API_KEY from workspace .env; shared values were preserved. Installed muse-chat synchronized; image/video code untouched.

Verification: python tests/muse-chat-m4a/test_m4a.py — 5 tests passed, including real config persistence and ignoring legacy chat-specific fields/variables. git diff --check passed.
