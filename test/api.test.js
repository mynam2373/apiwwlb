import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';

const temporaryDirectory = mkdtempSync(join(tmpdir(), 'apiwwlb-'));
process.env.APIWWLB_DB_PATH = join(temporaryDirectory, 'test.sqlite');

const [{ createApp }, { closeDatabase }] = await Promise.all([
  import('../index.js'),
  import('../database.js'),
]);

let server;
let baseUrl;

before(async () => {
  server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  closeDatabase();
  rmSync(temporaryDirectory, { recursive: true, force: true });
  delete process.env.APIWWLB_DB_PATH;
});

test('creates, lists, reads, and deletes text entries', async () => {
  const createResponse = await fetch(`${baseUrl}/api/text`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'nota.txt', text: 'contenido local' }),
  });
  assert.equal(createResponse.status, 201);
  const { item } = await createResponse.json();
  assert.equal(item.type, 'text');
  assert.equal(item.name, 'nota.txt');

  const listResponse = await fetch(`${baseUrl}/api/items?type=text`);
  assert.deepEqual((await listResponse.json()).items.map(({ id }) => id), [item.id]);

  const readResponse = await fetch(`${baseUrl}/api/items/${item.id}`);
  assert.equal(await readResponse.text(), 'contenido local');

  const deleteResponse = await fetch(`${baseUrl}/api/items/${item.id}`, {
    method: 'DELETE',
  });
  assert.equal(deleteResponse.status, 204);
  assert.equal((await fetch(`${baseUrl}/api/items/${item.id}`)).status, 404);
});

test('stores raw audio bytes and rejects image data without a matching signature', async () => {
  const audioBytes = Buffer.from([0x52, 0x49, 0x46, 0x46, 0x01, 0x02]);
  const audioResponse = await fetch(
    `${baseUrl}/api/audio?filename=grabacion.wav`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'audio/wav' },
      body: audioBytes,
    },
  );
  assert.equal(audioResponse.status, 201);
  const { item } = await audioResponse.json();
  const storedAudio = await fetch(`${baseUrl}/api/items/${item.id}`);
  assert.deepEqual(Buffer.from(await storedAudio.arrayBuffer()), audioBytes);

  const invalidImageResponse = await fetch(
    `${baseUrl}/api/images?filename=foto.png`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'image/png' },
      body: Buffer.from('not a PNG'),
    },
  );
  assert.equal(invalidImageResponse.status, 415);
});
