import { jest } from "@jest/globals";
import crypto from "node:crypto";
import VolatileFile from "../../src/VolatileFile.js";

describe("VolatileFile", () => {
  let file;
  let writeStreamInstanceMock;
  let writeStreamMock;

  beforeEach(() => {
    writeStreamInstanceMock = {
      on: jest.fn(),
      destroy: jest.fn(),
      end: jest.fn(),
      write: jest.fn(),
    };
    writeStreamMock = jest.fn(() => writeStreamInstanceMock);

    file = new VolatileFile({
      xname: "cat.png",
      originalFilename: "cat.png",
      mimetype: "image/png",
      createFileWriteStream: writeStreamMock,
    });

    file.open();
  });

  test("open()", (done) => {
    const error = new Error("test");
    file.on("error", (err) => {
      expect(err).toBe(error);
      done();
    });

    file.emit("error", error);

    expect(writeStreamMock).toBeCalled();
    expect(writeStreamInstanceMock.on).toBeCalledWith(
      "error",
      expect.any(Function)
    );
  });

  test("toJSON()", () => {
    const obj = file.toJSON();

    expect(obj.mimetype).toBe("image/png");
    expect(obj.originalFilename).toBe("cat.png");
  });

  test("toString()", () => {
    expect(file.toString()).toBe("VolatileFile: cat.png");
  });

  test("write()", (done) => {
    const buffer = Buffer.alloc(5);
    writeStreamInstanceMock.write.mockImplementationOnce((writeBuffer, cb) => {
      expect(buffer).toBe(writeBuffer);
      cb();
    });

    file.write(buffer, () => {
      done();
    });
  });

  test("end()", (done) => {
    writeStreamInstanceMock.end.mockImplementationOnce((cb) => {
      cb();
    });
    const fileEmitSpy = jest.spyOn(file, "emit");

    file.end(() => done());

    expect(fileEmitSpy).toBeCalledWith("end");
  });

  test("destroy()", () => {
    file.destroy();
    expect(writeStreamInstanceMock.destroy).toBeCalled();
  });
  test("write() to a destroyed stream does not feed the hash, and end() still calls back", (done) => {
    const hashed = new VolatileFile({
      originalFilename: "cat.png",
      mimetype: "image/png",
      hashAlgorithm: "sha256",
      createFileWriteStream: () => ({
        on: jest.fn(),
        closed: false,
        destroyed: true,
        write: jest.fn((writeBuffer, cb) => cb()),
        end: jest.fn(),
      }),
    });
    hashed.open();

    hashed.write(Buffer.from("hello"), () => {
      hashed.end(() => {
        expect(hashed.size).toBe(0);
        expect(hashed.hash).toBe(
          crypto.createHash("sha256").digest("hex")
        );
        done();
      });
    });
  });
});
