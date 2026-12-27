import test from 'node:test';
import assert from 'node:assert/strict';
import type { AssessmentAttempt, AssessmentDefinition, AttemptGrade } from '../src/features/learning/model';
import {
  LearningAttemptService,
  type LearningAttemptRepository,
  type LearningAuditEvent,
} from '../src/server/learning/attempt-service';

const definition: AssessmentDefinition = {
  id: 'math-foundations',
  title: 'Math foundations',
  status: 'published',
  durationSeconds: 300,
  maxAttempts: 1,
  version: 3,
  items: [{
    id: 'item1',
    type: 'multiple_choice',
    prompt: 'What is 2 + 2?',
    options: [{ id: 'a', text: '3' }, { id: 'b', text: '4' }],
    correctOptionId: 'b',
    points: 1,
  }],
};

test('attempt service returns candidate-safe content and submits once through repository transaction boundary', async () => {
  const attempts = new Map<string, AssessmentAttempt>();
  const grades = new Map<string, AttemptGrade>();
  const events: LearningAuditEvent[] = [];
  let id = 0;
  let now = 10_000;
  const repository: LearningAttemptRepository = {
    async getPublishedAssessment() { return definition; },
    async getAssessmentVersion(_id, version) { return version === definition.version ? definition : null; },
    async createAttemptIfBelowLimit(attempt, maxAttempts, event) {
      const count = [...attempts.values()].filter((x) => x.learnerId === attempt.learnerId && x.assessmentId === attempt.assessmentId).length;
      if (count >= maxAttempts) return false;
      attempts.set(attempt.id, attempt);
      events.push(event);
      return true;
    },
    async getAttemptForLearner(attemptId, learnerId) {
      const attempt = attempts.get(attemptId);
      return attempt?.learnerId === learnerId ? attempt : null;
    },
    async submitAttemptOnce(attemptId, learnerId, grade, _submittedAt, event) {
      const attempt = attempts.get(attemptId);
      if (!attempt || attempt.learnerId !== learnerId || attempt.status !== 'in_progress') return false;
      attempts.set(attemptId, { ...attempt, status: 'submitted', submittedAt: grade.submittedAt });
      grades.set(attemptId, grade);
      events.push(event);
      return true;
    },
  };
  const service = new LearningAttemptService({
    repository,
    createId: () => `generated-${++id}`,
    now: () => now,
  });

  const started = await service.start(definition.id, 'learner-1');
  assert.equal(started.candidateAssessment.items.length, 1);
  assert.equal('correctOptionId' in started.candidateAssessment.items[0], false);
  assert.equal(events[0].action, 'attempt_started');

  now += 1_000;
  const grade = await service.submit(started.attempt.id, 'learner-1', [{ itemId: 'item1', selectedOptionId: 'b' }]);
  assert.equal(grade.percentage, 100);
  assert.equal(grades.has(started.attempt.id), true);
  assert.equal(attempts.get(started.attempt.id)?.status, 'submitted');
  assert.equal(events[1].action, 'attempt_submitted');

  await assert.rejects(
    () => service.submit(started.attempt.id, 'learner-1', [{ itemId: 'item1', selectedOptionId: 'b' }]),
    /already been submitted/,
  );
});

test('attempt service enforces learner ownership and attempt limits', async () => {
  const attempts = new Map<string, AssessmentAttempt>();
  const repository: LearningAttemptRepository = {
    async getPublishedAssessment() { return definition; },
    async getAssessmentVersion() { return definition; },
    async createAttemptIfBelowLimit(attempt, maxAttempts) {
      const count = [...attempts.values()].filter((x) => x.learnerId === attempt.learnerId).length;
      if (count >= maxAttempts) return false;
      attempts.set(attempt.id, attempt);
      return true;
    },
    async getAttemptForLearner(attemptId, learnerId) {
      const attempt = attempts.get(attemptId);
      return attempt?.learnerId === learnerId ? attempt : null;
    },
    async submitAttemptOnce() { return false; },
  };
  let id = 0;
  const service = new LearningAttemptService({ repository, createId: () => `id-${++id}`, now: () => 50_000 });
  const first = await service.start(definition.id, 'learner-2');
  await assert.rejects(() => service.start(definition.id, 'learner-2'), /maximum number of attempts/);
  await assert.rejects(
    () => service.submit(first.attempt.id, 'someone-else', [{ itemId: 'item1', selectedOptionId: 'b' }]),
    /unavailable/,
  );
});
