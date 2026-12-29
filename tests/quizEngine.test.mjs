import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import {
  determineStudentPace,
  calculateAdaptiveQuizTimer,
  getQuizForTopic
} from '../src/services/quizEngine.ts';

const baseContext = {
  classLevel: 'Class 9',
  board: 'CBSE',
  stream: 'Not applicable',
  subject: 'Mathematics',
  chapter: 'Number Systems',
  topic: 'Irrational Numbers and Decimal Expansions',
  learningStyle: 'Simple',
  difficulty: 'Intermediate'
};

describe('quizEngine', () => {
  test('determineStudentPace prioritizes empirical timedQuizAnalytics over profile level', () => {
    assert.equal(
      determineStudentPace(
        { level: 'Beginner', overallAccuracy: 40 },
        { timedQuizAnalytics: { speedCategory: 'fast', averageResponseTime: 20 } }
      ),
      'Fast'
    );

    assert.equal(
      determineStudentPace(
        { level: 'Advanced', overallAccuracy: 95 },
        { timedQuizAnalytics: { speedCategory: 'slow', averageResponseTime: 65 } }
      ),
      'Needs More Time'
    );

    assert.equal(
      determineStudentPace({ level: 'Intermediate', overallAccuracy: 72 }, null),
      'Normal'
    );
  });

  test('calculateAdaptiveQuizTimer adjusts by class, subject, difficulty, and pace', () => {
    const mathTimer = calculateAdaptiveQuizTimer(
      baseContext,
      5,
      { level: 'Intermediate', overallAccuracy: 75 },
      null
    );
    // Class 9 (60) + Math (+15) + Intermediate (0) * Normal (1.0) = 75s/q
    assert.equal(mathTimer.secondsPerQuestion, 75);
    assert.equal(mathTimer.totalSeconds, 375);
    assert.equal(mathTimer.paceCategory, 'Normal');

    const englishFast = calculateAdaptiveQuizTimer(
      { ...baseContext, subject: 'English', difficulty: 'Beginner' },
      4,
      { level: 'Advanced', overallAccuracy: 92 },
      null
    );
    // (60 - 5 - 10) * 0.85 = 38.25 -> clamped to minimum 40s/q
    assert.equal(englishFast.secondsPerQuestion, 40);
    assert.equal(englishFast.totalSeconds, 160);
    assert.equal(englishFast.paceCategory, 'Fast');
  });

  test('calculateAdaptiveQuizTimer clamps upper bound at 120s per question', () => {
    const hardPhysics = calculateAdaptiveQuizTimer(
      {
        ...baseContext,
        classLevel: 'Class 12',
        stream: 'Science',
        subject: 'Physics',
        difficulty: 'Advanced'
      },
      3,
      { level: 'Beginner', overallAccuracy: 45 },
      null
    );
    // (75 + 15 + 15) * 1.2 = 126 -> clamped to 120s/q
    assert.equal(hardPhysics.secondsPerQuestion, 120);
    assert.equal(hardPhysics.totalSeconds, 360);
  });

  test('getQuizForTopic returns 3 to 5 valid questions with strict subject isolation', () => {
    const csQuestions = getQuizForTopic({
      ...baseContext,
      subject: 'Computer Science',
      chapter: 'Data Structures',
      topic: 'Stacks and Queues'
    });

    assert.ok(csQuestions.length >= 3 && csQuestions.length <= 5);
    for (const q of csQuestions) {
      assert.equal(q.options.length, 4);
      assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3);
      assert.equal(q.subject, 'Computer Science');
    }
  });
});
