import { strictEqual, deepEqual } from 'node:assert';
import test from 'node:test';
import formidable, { firstValues, readBooleans } from '../../src/index.js';
import { firstValues as firstValuesDeep } from '../../src/helpers/firstValues.js';
import { readBooleans as readBooleansDeep } from '../../src/helpers/readBooleans.js';

test('helpers are exported from the entry point', () => {
  strictEqual(firstValues, firstValuesDeep);
  strictEqual(readBooleans, readBooleansDeep);
});

test('firstValues and readBooleans from the entry point work together', () => {
  const form = formidable();
  form.type = 'multipart';
  const fields = firstValues(form, { name: ['a', 'b'], tags: ['x', 'y'], agree: ['on'] }, ['tags']);
  deepEqual(fields, { name: 'a', tags: ['x', 'y'], agree: 'on' });
  deepEqual(readBooleans(fields, ['agree', 'newsletter']), { name: 'a', tags: ['x', 'y'], agree: true, newsletter: false });
});
