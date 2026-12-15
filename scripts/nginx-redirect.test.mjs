import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const config = readFileSync(new URL('../deploy/nginx.conf', import.meta.url), 'utf8');

test('Nginx behind HTTPS Caddy never emits absolute redirects with internal :8080', () => {
  assert.match(config, /^\s*absolute_redirect off;\s*$/m);
  assert.doesNotMatch(config, /return\s+30[178]\s+https?:\/\//);
});

test('public SPA keeps real 404s and allows same-origin IPA recording', () => {
  assert.match(config, /microphone=\(self\)/);
  assert.match(config, /media-src 'self' blob:/);
  assert.match(config, /script-src 'self' 'wasm-unsafe-eval'; connect-src 'self' https:\/\/huggingface\.co/);
  assert.match(config, /root \/usr\/share\/nginx\/html;/);
  assert.match(config, /location \/\s*\{\s*try_files \$uri \$uri\/ =404;/);
});
