/* eslint-disable no-underscore-dangle */

import { StringDecoder } from "node:string_decoder";
import { Transform } from "node:stream";

// This is a buffering parser, have a look at StreamingQuerystring.js for a streaming parser
class QuerystringParser extends Transform {
  constructor(options = {}) {
    super({ readableObjectMode: true });
    this.globalOptions = { ...options };
    const textEncodings = [
      "utf-8",
      "utf8",
      "utf16le",
      "utf-16le",
      "ucs2",
      "ucs-2",
      "latin1",
      "binary",
      "ascii",
    ];
    const encoding = textEncodings.includes(
      String(options.encoding || "").toLowerCase()
    )
      ? options.encoding
      : "utf-8";
    this.decoder = new StringDecoder(encoding);
    this.buffer = "";
    this.bufferLength = 0;
  }

  _transform(buffer, encoding, callback) {
    this.buffer += this.decoder.write(buffer);
    this.bufferLength += buffer.length;
    callback();
  }

  _flush(callback) {
    this.buffer += this.decoder.end();
    const fields = new URLSearchParams(this.buffer);
    for (const [key, value] of fields) {
      this.push({
        key,
        value,
      });
    }
    this.buffer = "";
    callback();
  }
}

export default QuerystringParser;
