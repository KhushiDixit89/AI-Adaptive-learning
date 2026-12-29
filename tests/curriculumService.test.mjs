import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import {
  normalizeGrade,
  validateSubjectContext,
  getAvailableSubjects,
  getChapters,
  chapterMatches,
  topicMatches,
  getRecommendations,
  getLearningPath
} from '../src/services/curriculumService.ts';

describe('curriculumService', () => {
  test('normalizeGrade converts short grade formats and defaults invalid inputs to Class 9', () => {
    assert.equal(normalizeGrade('10th'), 'Class 10');
    assert.equal(normalizeGrade('6'), 'Class 6');
    assert.equal(normalizeGrade('Class 12'), 'Class 12');
    assert.equal(normalizeGrade(''), 'Class 9');
    assert.equal(normalizeGrade('college'), 'Class 9');
  });

  test('validateSubjectContext enforces strict matching and bilingual aliases', () => {
    assert.equal(validateSubjectContext('Mathematics', 'Mathematics'), true);
    assert.equal(validateSubjectContext('Mathematics', 'Ganit'), true);
    assert.equal(validateSubjectContext('Science', 'Vigyan'), true);
    assert.equal(validateSubjectContext('Social Science', 'Samajik Vigyan'), true);
    assert.equal(validateSubjectContext('Science', 'Computer Science'), false);
    assert.equal(validateSubjectContext('Mathematics', 'Physics'), false);
    assert.equal(validateSubjectContext('', 'Mathematics'), false);
  });

  test('getAvailableSubjects returns stream-appropriate subjects for senior classes', () => {
    const class9 = getAvailableSubjects('Class 9', 'CBSE', 'Science');
    assert.ok(class9.length > 0);

    const class12Commerce = getAvailableSubjects('Class 12', 'CBSE', 'Commerce');
    assert.ok(class12Commerce.some((s) => s.name === 'Accountancy' || s.name === 'Business Studies' || s.name === 'Economics'));
  });

  test('getChapters isolates classes and returns synthetic fallback for unknown subjects', () => {
    const class9Science = getChapters('Class 9', 'CBSE', 'Not applicable', 'Science');
    assert.ok(class9Science.length > 0);
    assert.ok(class9Science.every((c) => c.classLevel === 'Class 9'));

    const fallback = getChapters('Class 10', 'CBSE', 'Not applicable', 'Astronomy');
    assert.equal(fallback.length, 1);
    assert.equal(fallback[0].classLevel, 'Class 10');
    assert.equal(fallback[0].title, 'Astronomy Foundations');
  });

  test('chapterMatches and topicMatches guard against cross-topic collisions', () => {
    assert.equal(chapterMatches('Number Systems', 'number systems'), true);
    assert.equal(chapterMatches('Pair of Linear Equations', 'Linear Equations'), true);

    assert.equal(topicMatches('Irrational Numbers', 'Triangles'), false);
    assert.equal(topicMatches('Motion and Velocity', 'Carbon Functional Groups'), false);
    assert.equal(topicMatches('Binary Trees', 'Sorting Algorithms'), false);
    assert.equal(topicMatches('Quadratic Formula', 'Quadratic Formula'), true);
  });

  test('getRecommendations and getLearningPath produce structured items', () => {
    const recs = getRecommendations('Class 10', 'CBSE', 'Not applicable', 'Mathematics', ['Factorisation'], 55);
    assert.equal(recs.length, 2);
    assert.equal(recs[0].topic, 'Factorisation');
    assert.equal(recs[0].difficulty, 'Beginner');

    const path = getLearningPath('Class 9', 'CBSE', 'Not applicable', 'Science');
    assert.ok(path.length > 0);
    assert.equal(path[0].status, 'completed');
    assert.equal(path[0].stepNumber, 1);
    if (path.length > 1) {
      assert.equal(path[1].status, 'current');
    }
  });
});
