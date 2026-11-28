import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCropRect, getFilterCss, wrapTextLines } from './imageExport';

test('calculateCropRect preserves full bounds for matching 16:9 source', () => {
  const rect = calculateCropRect(1920, 1080, '16:9');
  assert.equal(rect.sx, 0);
  assert.equal(rect.sy, 0);
  assert.equal(rect.sw, 1920);
  assert.equal(rect.sh, 1080);
});

test('calculateCropRect center-crops 16:9 source to 4:3 and 1:1 cleanly', () => {
  const rect43 = calculateCropRect(1600, 900, '4:3');
  assert.equal(rect43.sw, 1200);
  assert.equal(rect43.sh, 900);
  assert.equal(rect43.sx, 200);
  assert.equal(rect43.sy, 0);

  const rect11 = calculateCropRect(1600, 900, '1:1');
  assert.equal(rect11.sw, 900);
  assert.equal(rect11.sh, 900);
  assert.equal(rect11.sx, 350);
  assert.equal(rect11.sy, 0);
});

test('calculateCropRect handles invalid zero dimensions safely', () => {
  const rect = calculateCropRect(0, 0, '16:9');
  assert.equal(rect.targetWidth, 0);
  assert.equal(rect.targetHeight, 0);
});

test('getFilterCss returns expected CSS filter strings', () => {
  assert.equal(getFilterCss('original'), 'none');
  assert.ok(getFilterCss('editorial').includes('contrast'));
  assert.ok(getFilterCss('documentary').includes('sepia'));
});

test('wrapTextLines wraps Vietnamese text within max characters per line', () => {
  const lines = wrapTextLines(
    'Bắt tạm giam 2 hiệu trưởng trường tiểu học ở Huế',
    24
  );
  assert.ok(lines.length >= 2);
  for (const line of lines) {
    assert.ok(line.length <= 24);
  }
  assert.equal(lines.join(' '), 'Bắt tạm giam 2 hiệu trưởng trường tiểu học ở Huế');
});
