import { deepStrictEqual, rejects } from 'node:assert';
import { Readable } from 'node:stream';
import test from 'node:test';
import formidable, { errors } from '../../src/index.js';

async function parseField(boundary, parameter) {
  const body = Buffer.from(
    `--${boundary}\r\nContent-Disposition: form-data; name="title"\r\n\r\nhello\r\n--${boundary}--\r\n`,
  );
  const req = Readable.from([body]);
  req.headers = {
    'content-type': `multipart/form-data; boundary=${parameter}; charset=utf-8`,
    'content-length': String(body.length),
  };
  const [fields] = await formidable({}).parse(req);
  return fields.title;
}

test('ignores whitespace before the next multipart parameter', async () => {
  deepStrictEqual(await parseField('example', 'example \t'), ['hello']);
});

test('preserves spaces inside a quoted multipart boundary', async () => {
  deepStrictEqual(await parseField('my boundary', '"my boundary" '), ['hello']);
});

test('rejects a whitespace-only multipart boundary', async () => {
  await rejects(parseField('example', ' \t'), {
    code: errors.missingMultipartBoundary,
  });
});
