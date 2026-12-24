"""Local m4a checks against actual config, CLI and validation; no fake server."""
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
ROOT=Path(__file__).resolve().parents[2]
SCRIPTS=ROOT/'skills/muse-chat/scripts'
sys.path.insert(0,str(SCRIPTS))
import relay_common as common
import muse_chat as chat

class M4ATests(unittest.TestCase):
    def test_schema(self):
        spec=json.loads((Path(__file__).parent/'openapi.json').read_text(encoding='utf-8'))
        self.assertEqual(set(spec['paths']),{'/models','/chat/completions'})
        op=spec['paths']['/chat/completions']['post']
        self.assertEqual(op['parameters'][0]['name'],'Idempotency-Key')
        self.assertEqual(set(op['requestBody']['content']['application/json']['schema']['required']),{'model','messages'})

    def test_real_shared_config(self):
        with tempfile.TemporaryDirectory() as directory:
            original=os.getcwd()
            old={k:v for k,v in os.environ.items() if k.startswith(('MUSE_','MUSEAI_'))}
            try:
                for k in old: del os.environ[k]
                os.chdir(directory)
                Path('.env').write_text('MUSE_ENDPOINT_URL=https://shared.example/v1\nMUSE_API_KEY=shared-test\nMUSE_CHAT_ENDPOINT_URL=http://localhost:55000/v1\nMUSE_CHAT_API_KEY=chat-test\nMUSE_CHAT_MODEL=account-id\n',encoding='utf-8')
                cfg=common.load_config('chat')
                self.assertEqual(cfg['endpoint'],'https://shared.example/v1')
                self.assertEqual(cfg['api_key'],'shared-test')
                self.assertEqual(cfg['model'],'account-id')
                common.save_config({'endpoint':'https://images.example/v1','api_key':'shared-config','chat_endpoint':'http://localhost:55001/v1','chat_api_key':'private-chat','chat_model':'saved-model','conversation_id':'ignored-old-id'})
                cfg=common.load_config('chat')
                self.assertEqual(cfg['endpoint'],'https://images.example/v1')
                self.assertEqual(cfg['api_key'],'shared-config')
                self.assertEqual(cfg['model'],'saved-model')
                result=subprocess.run([sys.executable,str(SCRIPTS/'muse_chat.py'),'config','set','--endpoint','http://localhost:55002/v1'],capture_output=True)
                self.assertEqual(result.returncode,0,result.stderr)
                saved=common.read_config()
                self.assertEqual(saved['endpoint'],'http://localhost:55002/v1')
                self.assertEqual(saved['api_key'],'shared-config')
                self.assertEqual(saved['chat_endpoint'],'http://localhost:55001/v1') # legacy field ignored
            finally:
                os.chdir(original)
                for k in list(os.environ):
                    if k.startswith(('MUSE_','MUSEAI_')): del os.environ[k]
                os.environ.update(old)

    def test_model_required_and_prompt(self):
        with self.assertRaises(ValueError):common.choose_model({})
        self.assertEqual(common.prompt_text('x'*5000),'x'*5000)
        with self.assertRaises(ValueError):common.prompt_text(' ')

    def test_invalid_idempotency_rejected_before_transport(self):
        for key in ('','x'*101,'bad\r\nheader'):
            with self.assertRaises(ValueError):
                common.request({'endpoint':'http://invalid.local','api_key':'test'},'/chat/completions',{},idempotency_key=key)

    def test_cli(self):
        args=chat.parser().parse_args(['ask','--text','hello','--idempotency-key','retry-123','--model','account'])
        self.assertEqual(args.idempotency_key,'retry-123')
        self.assertFalse(hasattr(args,'conversation_id'))
        run=subprocess.run([sys.executable,str(SCRIPTS/'muse_chat.py'),'--help'],capture_output=True)
        self.assertEqual(run.returncode,0)
        self.assertNotIn(b'conversation-create',run.stdout)

if __name__=='__main__':unittest.main(verbosity=2)
