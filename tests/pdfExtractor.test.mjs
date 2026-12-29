import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { reconstructPageTextFromItems } from '../src/utils/pdfExtractor.ts';

describe('pdfExtractor edge cases', () => {
  test('returns empty text and lines for empty or non-string inputs', () => {
    assert.deepEqual(reconstructPageTextFromItems([]), { text: '', lines: [] });
    assert.deepEqual(
      reconstructPageTextFromItems([{ str: null }, { str: '' }, { str: 123 }]),
      { text: '', lines: [] }
    );
  });

  test('handles items missing transform arrays without throwing', () => {
    const res = reconstructPageTextFromItems([
      { str: 'Standalone' },
      { str: 'Line' }
    ]);
    assert.equal(res.lines.length, 1);
    assert.match(res.text, /Standalone/);
    assert.match(res.text, /Line/);
  });

  test('inserts a blank line between paragraphs with large vertical gaps', () => {
    const res = reconstructPageTextFromItems([
      { str: 'Heading', transform: [1, 0, 0, 12, 40, 720], width: 60, height: 12 },
      { str: 'Paragraph body', transform: [1, 0, 0, 12, 40, 680], width: 100, height: 12 }
    ]);
    assert.equal(res.text, 'Heading\n\nParagraph body');
    assert.deepEqual(res.lines, ['Heading', 'Paragraph body']);
  });

  test('joins horizontally separated tokens with a single space', () => {
    const res = reconstructPageTextFromItems([
      { str: 'Hello', transform: [1, 0, 0, 12, 40, 700], width: 30, height: 12 },
      { str: 'World', transform: [1, 0, 0, 12, 80, 700], width: 32, height: 12 }
    ]);
    assert.equal(res.text, 'Hello World');
  });
});
