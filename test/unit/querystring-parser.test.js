import { QuerystringParser } from "../../src/index.js";

test("on constructor", () => {
  const parser = new QuerystringParser();
  expect(parser.constructor.name).toBe("QuerystringParser");
});

test("preserves raw UTF-8 split across chunks", async () => {
  const parser = new QuerystringParser();
  const body = Buffer.from("name=José&city=Zürich", "utf8");
  const splitAt = body.indexOf(0xc3) + 1; // inside the two-byte "é"
  const fields = [];
  parser.on("data", (field) => fields.push(field));
  const ended = new Promise((resolve, reject) => {
    parser.on("end", resolve);
    parser.on("error", reject);
  });
  parser.write(body.subarray(0, splitAt));
  parser.write(body.subarray(splitAt));
  parser.end();
  await ended;
  expect(fields).toEqual([
    { key: "name", value: "José" },
    { key: "city", value: "Zürich" },
  ]);
});

test.each(["utf16le", "utf-16le", "ucs2", "ucs-2"])(
  "accepts the %s encoding alias",
  async (encoding) => {
    const parser = new QuerystringParser({ encoding });
    const fields = [];
    parser.on("data", (field) => fields.push(field));
    const ended = new Promise((resolve, reject) => {
      parser.on("end", resolve);
      parser.on("error", reject);
    });
    parser.end(Buffer.from("name=José", "utf16le"));
    await ended;
    expect(fields).toEqual([{ key: "name", value: "José" }]);
  }
);

// ! skip
// test(function end =>
//   const FIELDS = { a: ['b', { c: 'd' }], e: 'f' };

//   gently.expect(GENTLY.hijacked.querystring, 'parse', (str) => {
//     assert.equal(str, parser.buffer);
//     return FIELDS;
//   });

//   gently.expect(parser, 'onField', Object.keys(FIELDS).length, (key, val) => {
//     assert.deepEqual(FIELDS[key], val);
//   });

//   gently.expect(parser, 'onEnd');

//   parser.buffer = 'my buffer';
//   parser.end();
//   assert.equal(parser.buffer, '');
// });
