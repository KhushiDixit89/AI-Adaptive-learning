import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import {
  EXPECTED_TIMES_SECONDS,
  WEIGHT_KNOWLEDGE,
  WEIGHT_TIME_EFFICIENCY,
  calculateLearningLevel,
  calculateQuestionTimeEfficiency,
  evaluateAssessmentSession
} from '../src/services/assessmentScoringService.ts';

const sampleQuestions = [
  {
    questionId: 'q1',
    chapterId: 'ch1',
    chapterName: 'Quadratic Equations',
    topic: 'Roots',
    subject: 'Mathematics',
    difficulty: 'easy',
    question: 'What is the discriminant of ax^2 + bx + c = 0?',
    options: ['b^2 - 4ac', 'b^2 + 4ac', '4ac - b^2', 'b - 4ac'],
    correctOption: 0,
    explanation: 'The discriminant is D = b^2 - 4ac.'
  },
  {
    questionId: 'q2',
    chapterId: 'ch1',
    chapterName: 'Quadratic Equations',
    topic: 'Roots',
    subject: 'Mathematics',
    difficulty: 'moderate',
    question: 'If D = 0, the roots are:',
    options: ['Imaginary', 'Real and distinct', 'Real and equal', 'Zero'],
    correctOption: 2,
    explanation: 'When D = 0, both roots are real and equal.'
  },
  {
    questionId: 'q3',
    chapterId: 'ch2',
    chapterName: 'Polynomials',
    topic: 'Zeros',
    subject: 'Mathematics',
    difficulty: 'difficult',
    question: 'Sum of zeros of ax^2 + bx + c = 0 is:',
    options: ['c/a', '-b/a', 'b/a', '-c/a'],
    correctOption: 1,
    explanation: 'Sum of zeros is -b/a.'
  }
];

describe('assessmentScoringService', () => {
  test('calculateLearningLevel maps boundary scores accurately', () => {
    assert.equal(calculateLearningLevel(0), 'Needs Foundation');
    assert.equal(calculateLearningLevel(30), 'Needs Foundation');
    assert.equal(calculateLearningLevel(31), 'Beginner');
    assert.equal(calculateLearningLevel(50), 'Beginner');
    assert.equal(calculateLearningLevel(51), 'Developing');
    assert.equal(calculateLearningLevel(70), 'Developing');
    assert.equal(calculateLearningLevel(71), 'Proficient');
    assert.equal(calculateLearningLevel(85), 'Proficient');
    assert.equal(calculateLearningLevel(86), 'Strong');
    assert.equal(calculateLearningLevel(100), 'Strong');
  });

  test('calculateQuestionTimeEfficiency rewards timely answers and floors decay at 40', () => {
    assert.equal(calculateQuestionTimeEfficiency(30, 'easy'), 100);
    assert.equal(calculateQuestionTimeEfficiency(EXPECTED_TIMES_SECONDS.easy, 'easy'), 100);
    assert.equal(calculateQuestionTimeEfficiency(EXPECTED_TIMES_SECONDS.moderate * 2, 'moderate'), 70);
    assert.equal(calculateQuestionTimeEfficiency(EXPECTED_TIMES_SECONDS.difficult * 10, 'difficult'), 40);
  });

  test('evaluateAssessmentSession handles mixed correct, incorrect, and unanswered answers', () => {
    const result = evaluateAssessmentSession(
      'student-1',
      sampleQuestions,
      {
        q1: { selectedOption: 0, timeSpentSeconds: 30 },
        q2: { selectedOption: 1, timeSpentSeconds: 75 }
        // q3 intentionally unanswered
      },
      150
    );

    assert.equal(result.totalQuestions, 3);
    assert.equal(result.correctAnswers, 1);
    assert.equal(result.incorrectAnswers, 1);
    assert.equal(result.unansweredAnswers, 1);
    assert.equal(result.knowledgeScore, 33);
    assert.equal(result.timeEfficiencyScore, 100);
    assert.equal(
      result.overallScore,
      Math.round(33 * WEIGHT_KNOWLEDGE + 100 * WEIGHT_TIME_EFFICIENCY)
    );
    assert.equal(result.difficultyPerformance.easy.accuracy, 100);
    assert.equal(result.difficultyPerformance.moderate.accuracy, 0);
    assert.equal(result.difficultyPerformance.difficult.accuracy, 0);
    assert.equal(result.averageTimeSeconds, 50);
  });

  test('evaluateAssessmentSession prioritizes gaps with prerequisites and generates review steps', () => {
    const result = evaluateAssessmentSession(
      'student-2',
      sampleQuestions,
      {
        q1: { selectedOption: 1, timeSpentSeconds: 40 },
        q2: { selectedOption: 0, timeSpentSeconds: 60 },
        q3: { selectedOption: 1, timeSpentSeconds: 100 }
      },
      200
    );

    assert.equal(result.strengths.length, 1);
    assert.match(result.strengths[0], /Zeros \(Polynomials\)/);
    assert.equal(result.identifiedGaps.length, 1);
    assert.equal(result.identifiedGaps[0].priority, 'High Priority');
    assert.equal(
      result.identifiedGaps[0].prerequisite,
      'Factorisation & Algebraic Expressions'
    );
    assert.equal(result.recommendedNextActions.length, 3);
    assert.equal(result.recommendedNextActions[0].actionType, 'review');
    assert.equal(result.recommendedNextActions[1].actionType, 'practice');
    assert.equal(result.recommendedNextActions[2].actionType, 'reassess');
  });

  test('evaluateAssessmentSession recommends accelerated learning when there are no gaps', () => {
    const result = evaluateAssessmentSession(
      'student-3',
      sampleQuestions,
      {
        q1: { selectedOption: 0, timeSpentSeconds: 25 },
        q2: { selectedOption: 2, timeSpentSeconds: 50 },
        q3: { selectedOption: 1, timeSpentSeconds: 80 }
      },
      155
    );

    assert.equal(result.overallScore, 100);
    assert.equal(result.learningLevel, 'Strong');
    assert.equal(result.identifiedGaps.length, 0);
    assert.equal(result.recommendedNextActions.length, 1);
    assert.match(result.recommendedNextActions[0].title, /Accelerated Learning/);
  });

  test('evaluateAssessmentSession handles empty question lists cleanly', () => {
    const result = evaluateAssessmentSession('student-empty', [], {}, 0, true);
    assert.equal(result.totalQuestions, 0);
    assert.equal(result.overallScore, 0);
    assert.equal(result.averageTimeSeconds, 0);
    assert.equal(result.isDemoMode, true);
  });
});
