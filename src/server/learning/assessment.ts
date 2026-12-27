import type {
  AssessmentAttempt,
  AssessmentDefinition,
  AttemptGrade,
  AttemptResponse,
  CandidateAssessment,
  ItemGrade,
} from '../../features/learning/model';

export const MAX_ASSESSMENT_DURATION_SECONDS = 3 * 60 * 60;
export const MAX_ASSESSMENT_ITEMS = 100;

export class AssessmentValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AssessmentValidationError';
  }
}

function isSafeIdentifier(value: string): boolean {
  return /^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(value);
}

export function validateAssessment(assessment: AssessmentDefinition): void {
  if (!assessment.id || !isSafeIdentifier(assessment.id)) {
    throw new AssessmentValidationError('Assessment identifier is invalid.');
  }
  if (assessment.status !== 'published') {
    throw new AssessmentValidationError('Only published assessments can be attempted.');
  }
  if (!Number.isInteger(assessment.version) || assessment.version < 1) {
    throw new AssessmentValidationError('Assessment version is invalid.');
  }
  if (!Number.isInteger(assessment.durationSeconds)
    || assessment.durationSeconds < 1
    || assessment.durationSeconds > MAX_ASSESSMENT_DURATION_SECONDS) {
    throw new AssessmentValidationError('Assessment duration is outside the allowed range.');
  }
  if (!Number.isInteger(assessment.maxAttempts) || assessment.maxAttempts < 1 || assessment.maxAttempts > 20) {
    throw new AssessmentValidationError('Maximum attempts must be between 1 and 20.');
  }
  if (!Array.isArray(assessment.items) || assessment.items.length < 1 || assessment.items.length > MAX_ASSESSMENT_ITEMS) {
    throw new AssessmentValidationError('Assessment must contain between 1 and 100 items.');
  }

  const itemIds = new Set<string>();
  for (const item of assessment.items) {
    if (!item.id || !isSafeIdentifier(item.id) || itemIds.has(item.id)) {
      throw new AssessmentValidationError('Assessment item identifiers must be valid and unique.');
    }
    itemIds.add(item.id);

    if (item.type !== 'multiple_choice' || !item.prompt.trim()) {
      throw new AssessmentValidationError('Assessment contains an unsupported or empty item.');
    }
    if (!Number.isFinite(item.points) || item.points <= 0 || item.points > 100) {
      throw new AssessmentValidationError('Item points must be greater than 0 and no more than 100.');
    }
    if (!Array.isArray(item.options) || item.options.length < 2 || item.options.length > 10) {
      throw new AssessmentValidationError('Each multiple-choice item must have between 2 and 10 options.');
    }
    const optionIds = new Set<string>();
    for (const option of item.options) {
      if (!option.id || !isSafeIdentifier(option.id) || optionIds.has(option.id) || !option.text.trim()) {
        throw new AssessmentValidationError('Option identifiers must be valid and unique, and option text cannot be empty.');
      }
      optionIds.add(option.id);
    }
    if (!optionIds.has(item.correctOptionId)) {
      throw new AssessmentValidationError('Correct option must refer to an option in the same item.');
    }
  }
}

/** Candidate payload intentionally omits every answer key and grading field. */
export function toCandidateAssessment(assessment: AssessmentDefinition): CandidateAssessment {
  validateAssessment(assessment);
  return {
    id: assessment.id,
    title: assessment.title,
    durationSeconds: assessment.durationSeconds,
    version: assessment.version,
    items: assessment.items.map(({ correctOptionId: _answerKey, explanation: _explanation, ...item }) => item),
  };
}

/** Create the immutable timing/version snapshot on the trusted server. */
export function createAttemptSnapshot(
  assessment: AssessmentDefinition,
  learnerId: string,
  attemptId: string,
  startedAt: number,
): AssessmentAttempt {
  validateAssessment(assessment);
  if (!learnerId.trim() || learnerId.length > 160) {
    throw new AssessmentValidationError('Learner identifier is invalid.');
  }
  if (!attemptId || !isSafeIdentifier(attemptId)) {
    throw new AssessmentValidationError('Attempt identifier is invalid.');
  }
  if (!Number.isSafeInteger(startedAt) || startedAt < 0) {
    throw new AssessmentValidationError('Attempt start time is invalid.');
  }

  return {
    id: attemptId,
    assessmentId: assessment.id,
    assessmentVersion: assessment.version,
    learnerId,
    status: 'in_progress',
    startedAt,
    expiresAt: startedAt + assessment.durationSeconds * 1000,
  };
}

/**
 * Pure grading function for trusted server code only.
 * The caller must load the authoritative assessment and attempt from storage,
 * verify ownership, and submit atomically before persisting the result.
 */
export function gradeAttempt(
  assessment: AssessmentDefinition,
  attempt: AssessmentAttempt,
  responses: AttemptResponse[],
  submittedAt: number,
): AttemptGrade {
  validateAssessment(assessment);
  if (attempt.assessmentId !== assessment.id || attempt.assessmentVersion !== assessment.version) {
    throw new AssessmentValidationError('Attempt does not match this assessment version.');
  }
  if (attempt.status !== 'in_progress') {
    throw new AssessmentValidationError('Attempt is not open for submission.');
  }
  if (!Number.isSafeInteger(submittedAt) || submittedAt < attempt.startedAt) {
    throw new AssessmentValidationError('Submission time is invalid.');
  }
  if (submittedAt > attempt.expiresAt) {
    throw new AssessmentValidationError('Attempt deadline has passed.');
  }
  if (!Array.isArray(responses) || responses.length > assessment.items.length) {
    throw new AssessmentValidationError('Response list is invalid.');
  }

  const itemById = new Map(assessment.items.map((item) => [item.id, item]));
  const responseById = new Map<string, string>();
  for (const response of responses) {
    if (!response || !itemById.has(response.itemId) || responseById.has(response.itemId)) {
      throw new AssessmentValidationError('Response contains an unknown or duplicate item.');
    }
    const item = itemById.get(response.itemId)!;
    if (!item.options.some((option) => option.id === response.selectedOptionId)) {
      throw new AssessmentValidationError('Response contains an unknown option.');
    }
    responseById.set(response.itemId, response.selectedOptionId);
  }

  const items: ItemGrade[] = assessment.items.map((item) => {
    const correct = responseById.get(item.id) === item.correctOptionId;
    return {
      itemId: item.id,
      earnedPoints: correct ? item.points : 0,
      possiblePoints: item.points,
      correct,
    };
  });
  const earnedPoints = items.reduce((sum, item) => sum + item.earnedPoints, 0);
  const possiblePoints = items.reduce((sum, item) => sum + item.possiblePoints, 0);

  return {
    attemptId: attempt.id,
    earnedPoints,
    possiblePoints,
    percentage: possiblePoints === 0 ? 0 : Math.round((earnedPoints / possiblePoints) * 10000) / 100,
    submittedAt,
    items,
  };
}
