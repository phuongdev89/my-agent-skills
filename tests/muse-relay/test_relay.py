"""Contract and real local logic checks; no mocked transport or generated media."""
import base64
import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]
SCRIPTS = ROOT / 'skills'
sys.path.insert(0, str(SCRIPTS / 'muse-image/scripts'))
import relay_common as common


def module(kind):
    spec = importlib.util.spec_from_file_location('muse_' + kind, SCRIPTS / f'muse-{kind}/scripts' / f'muse_{kind}.py')
    value = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(value)
    return value


class RelayTests(unittest.TestCase):
    def test_common_copies_identical(self):
        contents = [(SCRIPTS / f'muse-{k}/scripts/relay_common.py').read_bytes() for k in ('image', 'video')]
        self.assertEqual(contents[0], contents[1])

    def test_endpoints(self):
        for path in ('', '/v1', '/v1/chat/completions'):
            self.assertEqual(common.normalize_endpoint('https://example.org' + path), 'https://example.org/v1')
        self.assertEqual(common.normalize_endpoint('https://example.org/api/v1'), 'https://example.org/api/v1')
        with self.assertRaises(ValueError):
            common.normalize_endpoint('file:///secret')

    def test_prompt_bounds(self):
        self.assertEqual(common.prompt_text('x' * 4000), 'x' * 4000)
        for value in ('', '  ', 'x' * 4001):
            with self.assertRaises(ValueError):
                common.prompt_text(value)

    def test_real_multipart(self):
        with tempfile.TemporaryDirectory() as directory:
            image = Path(directory) / 'source.png'
            content = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=')
            image.write_bytes(content)
            body, mime = common.multipart({'prompt': 'edit'}, [('image', image, {'.png'}, 1024)])
            self.assertIn(content, body)
            self.assertIn(b'name="image"', body)
            self.assertIn(b'name="prompt"', body)
            self.assertTrue(mime.startswith('multipart/form-data; boundary='))
            with self.assertRaises(ValueError):
                common.multipart({}, [('image', image, {'.png'}, 1)])

    def test_save_all_base64_images(self):
        image = module('image')
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / 'out.png'
            # Exercise actual decoding and writes, not a mocked saver.
            content = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=')
            image.save_result({}, {'data': [{'b64_json': base64.b64encode(content).decode()}] * 2}, output)
            self.assertEqual(output.with_name('out_1.png').read_bytes(), content)
            self.assertEqual(output.with_name('out_2.png').read_bytes(), content)

    def test_video_cli_and_terminal_logic(self):
        video = module('video')
        args = video.parser().parse_args(['create', '--prompt', 'test', '--duration', '7', '-o', 'out.mp4'])
        self.assertEqual(args.seconds, 7)
        result = {'urls': ['https://example.org/video.mp4']}
        self.assertEqual(video.poll_task({'timeout': 1}, {'id': 'job', 'status': 'done', 'result': result}, 1), result)
        with self.assertRaises(RuntimeError):
            video.poll_task({'timeout': 1}, {'id': 'job', 'status': 'failed', 'error': 'generation failed'}, 1)

    def test_all_help_and_removed_flags(self):
        for kind in ('chat', 'image', 'video'):
            script = SCRIPTS / f'muse-{kind}/scripts' / f'muse_{kind}.py'
            run = subprocess.run([sys.executable, str(script), '--help'], capture_output=True)
            self.assertEqual(run.returncode, 0, run.stderr)
        run = subprocess.run([sys.executable, str(SCRIPTS / 'muse-video/scripts/muse_video.py'), 'create', '--prompt', 'test', '--seconds', '60', '-o', 'out.mp4'], capture_output=True)
        self.assertEqual(run.returncode, 2)

    def test_openapi_snapshot_contract(self):
        # Actual public document downloaded during review, not a fabricated API fixture.
        spec = json.loads((ROOT / 'tests/muse-relay/openapi.json').read_text(encoding='utf-8'))
        paths = spec['paths']
        for path in ('/v1/models', '/v1/chat/completions', '/v1/images/generations', '/v1/images/edits', '/v1/videos/generations', '/v1/videos/generations/{id}', '/v1/videos/edits', '/v1/conversations/{id}/messages'):
            self.assertIn(path, paths)
        schemas = spec['components']['schemas']
        self.assertEqual(set(module('image').SIZES), set(schemas['ImageGenerationRequest']['properties']['size']['enum']))
        seconds = schemas['VideoGenerationRequest']['properties']['seconds']
        self.assertEqual((seconds['minimum'], seconds['maximum']), (5, 10))
        self.assertIn('urls', schemas['VideoGenerationStatus']['properties']['result']['oneOf'][0]['properties'])
        for kind, schema in (('image', 'ImageGenerationRequest'), ('video', 'VideoGenerationRequest')):
            source = (SCRIPTS / f'muse-{kind}/scripts' / f'muse_{kind}.py').read_text(encoding='utf-8')
            self.assertNotIn('X-Account-ID', source)
            self.assertIn('model', schemas[schema]['required'])


if __name__ == '__main__':
    unittest.main(verbosity=2)
