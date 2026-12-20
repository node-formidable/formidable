import { createServer, request as _request } from "node:http";
import { Writable } from "node:stream";
import assert, { strictEqual } from "node:assert";
import formidable from "../../src/index.js";

const PORT = 13541;

test("multipart keeps a multi-byte header character that is split across chunks", (done) => {
  const server = createServer((req, res) => {
    const form = formidable({
      fileWriteStreamHandler: () =>
        new Writable({
          write(chunk, encoding, callback) {
            callback();
          },
        }),
    });

    form.parse(req, (err, fields, files) => {
      assert(!err, "should not have error, but be falsey");
      strictEqual(files.upload[0].originalFilename, "日本語.txt");

      res.end();
      server.close();
      done();
    });
  });

  server.listen(PORT, (err) => {
    assert(!err, "should not have error, but be falsey");

    const boundary = "----formidableboundary";
    const request = _request({
      port: PORT,
      method: "POST",
      headers: {
        "Content-Type": `multipart/form-data; boundary=${boundary}`,
      },
    });

    const body = Buffer.from(
      `--${boundary}\r\n` +
        `Content-Disposition: form-data; name="upload"; filename="日本語.txt"\r\n` +
        `Content-Type: text/plain\r\n` +
        `\r\n` +
        `hello\r\n` +
        `--${boundary}--\r\n`
    );
    // cut inside the 3 bytes of the first character of the filename
    const cut = body.indexOf(Buffer.from("日")) + 1;
    request.write(body.subarray(0, cut));
    setTimeout(() => {
      request.write(body.subarray(cut));
      request.end();
    }, 50);
  });
});
