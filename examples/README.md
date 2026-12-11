# Formidable Examples

Run any example from the repository root with Node.js (after `npm install`):

```bash
node examples/<example-file>.js
```

Note: Framework-specific and cloud examples (`with-express.js`, `express-middleware.js`, `with-koa2.js`, `store-files-on-s3.js`) require their corresponding packages (`express`, `koa`, `aws-sdk`) to be installed.

## Examples

| File | Description |
| --- | --- |
| [`with-http.js`](./with-http.js) | Basic Node.js `http` server handling multipart file uploads with custom filename formatting and error handling. |
| [`with-express.js`](./with-express.js) | Integrating Formidable inside an `express` route handler. |
| [`express-middleware.js`](./express-middleware.js) | Wrapping `form.parse` as reusable `express` middleware that attaches `req.fields` and `req.files`. |
| [`with-koa2.js`](./with-koa2.js) | Using Formidable with `koa` (v2) async middleware. |
| [`upload-multiple-files.js`](./upload-multiple-files.js) | Uploading multiple files (`<input type="file" multiple>`) over `multipart/form-data`. |
| [`multiples.js`](./multiples.js) | Handling repeated/array form fields (e.g. `name="text_multiple[]"`) alongside single fields. |
| [`json.js`](./json.js) | Parsing incoming `application/json` POST payloads. |
| [`urlencoded-no-enctype.js`](./urlencoded-no-enctype.js) | Parsing default `application/x-www-form-urlencoded` form submissions (when `enctype` is omitted). |
| [`multipart-parser.js`](./multipart-parser.js) | Low-level usage of `MultipartParser` directly with a `FormData` stream. |
| [`forceBuffer.js`](./forceBuffer.js) | Using `fileWriteStreamHandler` to collect uploaded file chunks into an in-memory `Buffer`. |
| [`log-file-content-to-console.js`](./log-file-content-to-console.js) | Streaming uploaded file chunks directly to `console.log` via a custom `Writable` stream. |
| [`store-files-on-s3.js`](./store-files-on-s3.js) | Streaming uploaded files directly to Amazon S3 via `fileWriteStreamHandler` and `aws-sdk`. |
