import assert from 'node:assert/strict';
import fs from 'node:fs';
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const entry = 'Stillmark.html';
for (const base of ['', 'shotflow-app/']) {
  assert.equal(json(base + 'shotflow-manifest.json').start_url, './' + entry);
  assert(!fs.existsSync(base + 'shotflow.html'));
  assert.match(fs.readFileSync(base + entry, 'utf8'), /function outDialog/);
  const cap = json(base + 'capabilities.json');
  assert.equal(cap.ui.entry, entry);
  assert.deepEqual(Object.keys(cap.formats), ['stillmark/1']);
  const spec = cap.formats['stillmark/1'];
  for (const path of [...spec.examplePaths, ...spec.schemaPaths, spec.guidePath, spec.specPath])
    assert(fs.existsSync(base + path), path);
  assert.equal(json(base + spec.schemaPaths[0]).properties.format.const, 'stillmark/1');
}
