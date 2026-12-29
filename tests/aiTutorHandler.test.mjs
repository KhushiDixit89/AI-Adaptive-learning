import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { handleAITutorRequest } from '../src/server/aiTutorHandler.ts';

describe('aiTutorHandler (offline)', () => {
  test('rejects blank message with 400', async () => {
    const res = await handleAITutorRequest({ message: '   ' }, { apiKey: 'test-key' });
    assert.equal(res.status, 400);
    assert.equal(res.body.error, 'Please enter a question.');
  });

  test('rejects missing message and question with 400', async () => {
    const res = await handleAITutorRequest({}, { apiKey: 'test-key' });
    assert.equal(res.status, 400);
    assert.equal(res.body.error, 'Please enter a question.');
  });

  test('returns 503 with notConfigured flag when OPENAI_API_KEY is missing', async () => {
    const prevKey = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;
    try {
      const res = await handleAITutorRequest(
        { question: 'What is osmosis?' },
        { apiKey: '' }
      );
      assert.equal(res.status, 503);
      assert.equal(res.body.notConfigured, true);
      assert.match(res.body.error, /OPENAI_API_KEY/);
    } finally {
      if (prevKey !== undefined) {
        process.env.OPENAI_API_KEY = prevKey;
      }
    }
  });
});
