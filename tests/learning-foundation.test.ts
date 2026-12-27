import test from 'node:test';
import assert from 'node:assert/strict';
import type { AssessmentDefinition } from '../src/features/learning/model';
import {
  createAttemptSnapshot,
  gradeAttempt,
  toCandidateAssessment,
  validateAssessment,
} from '../src/server/learning/assessment';
import { serializeQtiChoiceItem } from '../src/features/learning/qti/serialize';
import { validateH5PManifest } from '../src/features/learning/h5p/manifest';

const assessment: AssessmentDefinition = {
  id: 'biology-basics',
  title: 'Biology basics',
  status: 'published',
  durationSeconds: 600,
  maxAttempts: 2,
  version: 1,
  items: [
    {
      id: 'q1',
      type: 'multiple_choice',
      prompt: 'Which process do plants use to make glucose?',
      options: [
        { id: 'a', text: 'Respiration' },
        { id: 'b', text: 'Photosynthesis' },
      ],
      correctOptionId: 'b',
      points: 2,
      explanation: 'Photosynthesis converts light energy into chemical energy.',
    },
    {
      id: 'q2',
      type: 'multiple_choice',
      prompt: 'Which gas is absorbed during photosynthesis?',
      options: [
        { id: 'a', text: 'Oxygen' },
        { id: 'b', text: 'Carbon dioxide' },
      ],
      correctOptionId: 'b',
      points: 1,
    },
  ],
};

test('candidate assessment never exposes answer keys or explanations', () => {
  const candidate = toCandidateAssessment(assessment);
  const serialized = JSON.stringify(candidate);
  assert.equal(serialized.includes('correctOptionId'), false);
  assert.equal(serialized.includes('explanation'), false);
  assert.equal(candidate.items.length, 2);
});

test('attempt snapshots use server-provided start time and assessment version', () => {
  const attempt = createAttemptSnapshot(assessment, 'learner-123', 'attempt-1', 1_000_000);
  assert.equal(attempt.startedAt, 1_000_000);
  assert.equal(attempt.expiresAt, 1_600_000);
  assert.equal(attempt.assessmentVersion, 1);
  assert.equal(attempt.status, 'in_progress');
});

test('draft assessments cannot be started', () => {
  assert.throws(() => validateAssessment({ ...assessment, status: 'draft' }), /published/);
});

test('grading is calculated from authoritative item keys and missing responses score zero', () => {
  const attempt = createAttemptSnapshot(assessment, 'learner-123', 'attempt-2', 1_000_000);
  const grade = gradeAttempt(assessment, attempt, [{ itemId: 'q1', selectedOptionId: 'b' }], 1_100_000);
  assert.equal(grade.earnedPoints, 2);
  assert.equal(grade.possiblePoints, 3);
  assert.equal(grade.percentage, 66.67);
  assert.deepEqual(grade.items.map((item) => item.correct), [true, false]);
});

test('grading rejects unknown, duplicate and late responses', () => {
  const attempt = createAttemptSnapshot(assessment, 'learner-123', 'attempt-3', 1_000_000);
  assert.throws(() => gradeAttempt(assessment, attempt, [{ itemId: 'unknown', selectedOptionId: 'a' }], 1_100_000), /unknown or duplicate/);
  assert.throws(() => gradeAttempt(assessment, attempt, [
    { itemId: 'q1', selectedOptionId: 'a' },
    { itemId: 'q1', selectedOptionId: 'b' },
  ], 1_100_000), /unknown or duplicate/);
  assert.throws(() => gradeAttempt(assessment, attempt, [], attempt.expiresAt + 1), /deadline/);
});

test('QTI serializer escapes prompt and option text and retains QTI response processing', () => {
  const xml = serializeQtiChoiceItem({
    ...assessment.items[0],
    prompt: 'Choose <the> correct & safe option',
    options: [{ id: 'a', text: 'A & B' }, { id: 'b', text: 'C < D' }],
  });
  assert.match(xml, /Choose &lt;the&gt; correct &amp; safe option/);
  assert.match(xml, /A &amp; B/);
  assert.match(xml, /match_correct/);
  assert.doesNotMatch(xml, /<the>/);
});

test('QTI serializer rejects an invalid correct-option reference', () => {
  assert.throws(() => serializeQtiChoiceItem({ ...assessment.items[0], correctOptionId: 'missing' }), /correct response/);
});

test('H5P manifest validator accepts a minimal well-formed manifest', () => {
  const result = validateH5PManifest({
    title: 'Photosynthesis interactive',
    language: 'en',
    mainLibrary: 'H5P.MultiChoice',
    embedTypes: ['div', 'iframe'],
    preloadedDependencies: [{ machineName: 'H5P.MultiChoice', majorVersion: 1, minorVersion: 16 }],
  });
  assert.equal(result.valid, true);
  assert.equal(result.manifest?.preloadedDependencies.length, 1);
});

test('H5P manifest validator rejects unsafe or malformed library metadata', () => {
  const result = validateH5PManifest({
    title: '<script>alert(1)</script>',
    language: 'en',
    mainLibrary: 'https://example.com/library.js',
    embedTypes: ['script'],
    preloadedDependencies: [{ machineName: '../escape', majorVersion: 0, minorVersion: -1 }],
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.length >= 3);
});
