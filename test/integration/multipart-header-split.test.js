import { createServer, request as _request } from "node:http";
import { Writable } from "node:stream";
import assert, { strictEqual } from "node:assert";
import formidable from "../../src/index.js";

let server;

afterEach(() => {
  if (server) {
    server.close();
    server = undefined;
  }
});

test("multipart keeps a multi-byte header character that is split across chunks", (done) => {
  server = createServer((req, res) => {
    const form = formidable({
      fileWriteStreamHandler: () =>
        new Writable({
          write(chunk, encoding, callback) {
            callback();
          },
        }),
    });

    form.parse(req, (err, fields, files) => {
      try {
        assert(!err, "should not have error, but be falsey");
        strictEqual(files.upload[0].originalFilename, "日本語.txt");
      } catch (assertionError) {
        res.end();
        done(assertionError);
        return;
      }

      res.end();
      done();
    });
  });

  server.listen(0, (err) => {
    assert(!err, "should not have error, but be falsey");

    const boundary = "----formidableboundary";
    const request = _request({
      port: server.address().port,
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
