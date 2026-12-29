import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import {
  cleanExtractedText,
  cleanChapterTitle,
  isProseSentence,
  splitInlineChapters,
  extractTableOfContents,
  getFallbackSyllabusParse
} from '../src/lib/aiSyllabusParser.ts';

describe('aiSyllabusParser helpers', () => {
  test('cleanExtractedText unescapes sequences and collapses excessive whitespace', () => {
    const raw = 'Chapter\\n1\\t\\tNumber\\(Systems\\)\\r\\n\\r\\n\\r\\nPolynomials';
    const cleaned = cleanExtractedText(raw);
    assert.equal(cleaned, 'Chapter\n1 Number(Systems)\n\nPolynomials');
    assert.equal(cleanExtractedText(''), '');
  });

  test('cleanChapterTitle strips prefixes, marks, trailing digits, and title-cases ALL CAPS', () => {
    assert.equal(cleanChapterTitle('Chapter 2: QUADRATIC EQUATIONS (12 Marks)'), 'Quadratic Equations');
    assert.equal(cleanChapterTitle('Unit III - Real Numbers 06'), 'Real Numbers');
    assert.equal(cleanChapterTitle('• Coordinate Geometry:'), 'Coordinate Geometry');
  });

  test('isProseSentence distinguishes textbook sentences from concise titles', () => {
    assert.equal(isProseSentence(''), true);
    assert.equal(isProseSentence('starts with lowercase'), true);
    assert.equal(isProseSentence('Where are we going?'), true);
    assert.equal(isProseSentence('One Two Three Four Five Six Seven Eight Nine Ten'), true);
    assert.equal(isProseSentence('Linear Equations in Two Variables'), false);
  });

  test('splitInlineChapters splits comma-separated short titles while preserving numbered titles', () => {
    assert.deepEqual(
      splitInlineChapters('Quadratic, Integration, Statistics, Probability'),
      ['Quadratic', 'Integration', 'Statistics', 'Probability']
    );
    assert.deepEqual(
      splitInlineChapters('2 ── Acids, Bases and Salts'),
      ['2 ── Acids, Bases and Salts']
    );
    assert.deepEqual(splitInlineChapters('   '), []);
  });

  test('extractTableOfContents returns entries when TOC markers are present and empty otherwise', () => {
    assert.deepEqual(extractTableOfContents(['No table of contents here.']), {
      entries: [],
      tocEndIndex: -1
    });

    const lines = [
      'Table of Contents',
      '1. Real Numbers .... 1',
      '2. Polynomials .... 20',
      '3. Quadratic Equations .... 40'
    ];
    const result = extractTableOfContents(lines);
    assert.equal(result.entries.length, 3);
    assert.equal(result.entries[0].chapterTitle, 'Real Numbers');
    assert.equal(result.entries[0].startPage, 1);
    assert.equal(result.entries[1].chapterTitle, 'Polynomials');
    assert.equal(result.entries[2].startPage, 40);
  });

  test('getFallbackSyllabusParse returns an empty cold-start syllabus object', () => {
    assert.deepEqual(getFallbackSyllabusParse('Mathematics'), {
      chapters: [],
      rawText: ''
    });
  });
});
