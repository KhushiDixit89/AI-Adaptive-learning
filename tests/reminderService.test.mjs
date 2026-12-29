import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => (storage.has(key) ? storage.get(key) : null),
  setItem: (key, value) => { storage.set(key, String(value)); },
  removeItem: (key) => { storage.delete(key); },
  clear: () => { storage.clear(); }
};

import {
  DEFAULT_REMINDER_SETTINGS,
  loadReminderSettings,
  saveReminderSettings,
  recordReminderDismissal,
  recordReminderSnooze,
  isReminderActive,
  generateSmartReminder
} from '../src/services/reminderService.ts';

const mockStudent = {
  id: 'u1',
  name: 'Riya',
  email: 'riya@example.com',
  grade: 'Class 10',
  level: 'Intermediate',
  preferredSubjects: ['Science'],
  preferredStyle: 'Visual',
  createdAt: '2026-01-01T00:00:00.000Z',
  streak: 6
};

const mockContext = {
  classLevel: 'Class 10',
  board: 'CBSE',
  stream: 'Science',
  subject: 'Science',
  chapter: 'Chemical Reactions and Equations',
  topic: 'Balancing Equations',
  learningStyle: 'Visual',
  difficulty: 'Intermediate'
};

const mockSubjects = [
  {
    id: 'sci',
    name: 'Science',
    progress: 50,
    level: 'Intermediate',
    accuracy: 65,
    completedTopics: 3,
    totalTopics: 6,
    strengths: ['Acids and Bases'],
    weaknesses: ['Redox Reactions'],
    icon: '🔬',
    color: '#10B981',
    bgLight: '#ECFDF5',
    description: 'Class 10 Science'
  }
];

describe('reminderService', () => {
  beforeEach(() => {
    storage.clear();
  });

  test('loads defaults and persists updated reminder settings', () => {
    assert.deepEqual(loadReminderSettings(), DEFAULT_REMINDER_SETTINGS);

    const updated = { ...DEFAULT_REMINDER_SETTINGS, preferredTime: '20:30', enabled: false };
    saveReminderSettings(updated);
    assert.deepEqual(loadReminderSettings(), updated);
  });

  test('returns null when reminders are disabled', () => {
    const reminder = generateSmartReminder({
      student: mockStudent,
      currentLearningContext: mockContext,
      lastQuizResult: null,
      subjects: mockSubjects,
      reminderSettings: { ...DEFAULT_REMINDER_SETTINGS, enabled: false }
    });
    assert.equal(reminder, null);
  });

  test('prioritizes unfinished lesson, then weak topic, then pending quiz', () => {
    const first = generateSmartReminder({
      student: mockStudent,
      currentLearningContext: mockContext,
      lastQuizResult: null,
      subjects: mockSubjects,
      reminderSettings: DEFAULT_REMINDER_SETTINGS
    });
    assert.equal(first?.type, 'continue_lesson');

    const second = generateSmartReminder({
      student: mockStudent,
      currentLearningContext: mockContext,
      lastQuizResult: null,
      subjects: mockSubjects,
      reminderSettings: { ...DEFAULT_REMINDER_SETTINGS, remindUnfinishedLessons: false }
    });
    assert.equal(second?.type, 'weak_topic');
    assert.equal(second?.topic, 'Redox Reactions');

    const third = generateSmartReminder({
      student: mockStudent,
      currentLearningContext: mockContext,
      lastQuizResult: null,
      subjects: mockSubjects,
      reminderSettings: {
        ...DEFAULT_REMINDER_SETTINGS,
        remindUnfinishedLessons: false,
        remindWeakTopics: false
      }
    });
    assert.equal(third?.type, 'quiz_pending');
  });

  test('snoozing and dismissing mark a reminder inactive and promote the next priority', () => {
    const top = generateSmartReminder({
      student: mockStudent,
      currentLearningContext: mockContext,
      lastQuizResult: null,
      subjects: mockSubjects,
      reminderSettings: DEFAULT_REMINDER_SETTINGS
    });
    assert.ok(top);
    assert.equal(isReminderActive(top.id), true);

    recordReminderSnooze(top.id, 'later_today');
    assert.equal(isReminderActive(top.id), false);

    const next = generateSmartReminder({
      student: mockStudent,
      currentLearningContext: mockContext,
      lastQuizResult: null,
      subjects: mockSubjects,
      reminderSettings: DEFAULT_REMINDER_SETTINGS
    });
    assert.equal(next?.type, 'weak_topic');

    recordReminderDismissal(next.id);
    assert.equal(isReminderActive(next.id), false);
  });
});
