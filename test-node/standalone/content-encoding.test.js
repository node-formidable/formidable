import { deepEqual } from 'node:assert';
import { Readable } from 'node:stream';
import test from 'node:test';
import { brotliCompressSync, deflateSync, gzipSync } from 'node:zlib';
import formidable from '../../src/index.js';

async function parseEncoded(body, contentEncoding) {
  const req = Readable.from([body]);
  req.headers = {
    'content-type': 'application/x-www-form-urlencoded',
    'content-length': String(body.length),
    'content-encoding': contentEncoding,
  };
  const [fields] = await formidable({}).parse(req);
  return { ...fields };
}

test('content-encoding is matched case-insensitively', async () => {
  const body = Buffer.from('name=alice&city=paris');
  const expected = { name: ['alice'], city: ['paris'] };

  deepEqual(await parseEncoded(gzipSync(body), 'GZIP'), expected);
  deepEqual(await parseEncoded(deflateSync(body), 'Deflate'), expected);
  deepEqual(await parseEncoded(brotliCompressSync(body), 'BR'), expected);
});

test('content-encoding ignores surrounding whitespace', async () => {
  const body = gzipSync(Buffer.from('name=alice'));
  deepEqual(await parseEncoded(body, ' Gzip '), { name: ['alice'] });
});
