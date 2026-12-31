/* eslint-disable no-underscore-dangle */

import { Transform } from "node:stream";

class JSONParser extends Transform {
  constructor(options = {}) {
    super({ readableObjectMode: true });
    this.chunks = [];
    this.globalOptions = { ...options };
  }

  _transform(chunk, encoding, callback) {
    // keep raw bytes: decoding each chunk on its own would corrupt a multi-byte
    // character that is split across two chunks
    this.chunks.push(chunk);
    callback();
  }

  _flush(callback) {
    try {
      const fields = JSON.parse(Buffer.concat(this.chunks).toString());
      this.push(fields);
    } catch (e) {
      callback(e);
      return;
    }
    this.chunks = null;
    callback();
  }
}

export default JSONParser;
