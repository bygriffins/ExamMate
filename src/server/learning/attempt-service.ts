import type {
  AssessmentAttempt,
  AssessmentDefinition,
  AttemptGrade,
  CandidateAssessment,
} from '../../features/learning/model';
import {
  createAttemptSnapshot,
  gradeAttempt,
  toCandidateAssessment,
  validateAssessment,
} from './assessment';

export interface LearningAuditEvent {
  id: string;
  actorId: string;
  entityType: 'assessment_attempt';
  entityId: string;
  action: 'attempt_started' | 'attempt_submitted';
  occurredAt: number;
  metadata: {
    assessmentId: string;
    assessmentVersion: number;
  };
}

/**
 * Persistence contract for a real database adapter.
 *
 * The two write methods MUST be transactional:
 * - createAttemptIfBelowLimit must check the limit and insert the attempt
 *   atomically, so simultaneous requests cannot exceed maxAttempts.
 * - submitAttemptOnce must compare-and-set in_progress -> submitted, persist
 *   the grade, and append the audit event in one transaction.
 */
export interface LearningAttemptRepository {
  getPublishedAssessment(assessmentId: string): Promise<AssessmentDefinition | null>;
  getAssessmentVersion(assessmentId: string, version: number): Promise<AssessmentDefinition | null>;
  createAttemptIfBelowLimit(
    attempt: AssessmentAttempt,
    maxAttempts: number,
    auditEvent: LearningAuditEvent,
  ): Promise<boolean>;
  getAttemptForLearner(attemptId: string, learnerId: string): Promise<AssessmentAttempt | null>;
  submitAttemptOnce(
    attemptId: string,
    learnerId: string,
    grade: AttemptGrade,
    submittedAt: number,
    auditEvent: LearningAuditEvent,
  ): Promise<boolean>;
}

export class LearningAttemptServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LearningAttemptServiceError';
  }
}

export interface LearningAttemptServiceOptions {
  repository: LearningAttemptRepository;
  createId(): string;
  now(): number;
}

export interface StartedAttempt {
  attempt: AssessmentAttempt;
  candidateAssessment: CandidateAssessment;
}

/** ExamMate-owned attempt orchestration; persistence and identity are injected. */
export class LearningAttemptService {
  private readonly repository: LearningAttemptRepository;
  private readonly createId: () => string;
  private readonly now: () => number;

  constructor(options: LearningAttemptServiceOptions) {
    this.repository = options.repository;
    this.createId = options.createId;
    this.now = options.now;
  }

  async start(assessmentId: string, learnerId: string): Promise<StartedAttempt> {
    if (!learnerId.trim()) throw new LearningAttemptServiceError('A verified learner identity is required.');
    const assessment = await this.repository.getPublishedAssessment(assessmentId);
    if (!assessment) throw new LearningAttemptServiceError('Assessment is unavailable.');
    validateAssessment(assessment);

    const startedAt = this.now();
    const attempt = createAttemptSnapshot(assessment, learnerId, this.createId(), startedAt);
    const auditEvent: LearningAuditEvent = {
      id: this.createId(),
      actorId: learnerId,
      entityType: 'assessment_attempt',
      entityId: attempt.id,
      action: 'attempt_started',
      occurredAt: startedAt,
      metadata: { assessmentId: assessment.id, assessmentVersion: assessment.version },
    };

    const created = await this.repository.createAttemptIfBelowLimit(attempt, assessment.maxAttempts, auditEvent);
    if (!created) throw new LearningAttemptServiceError('The maximum number of attempts has been reached.');
    return { attempt, candidateAssessment: toCandidateAssessment(assessment) };
  }

  async submit(
    attemptId: string,
    learnerId: string,
    responses: Parameters<typeof gradeAttempt>[2],
  ): Promise<AttemptGrade> {
    if (!learnerId.trim()) throw new LearningAttemptServiceError('A verified learner identity is required.');
    const attempt = await this.repository.getAttemptForLearner(attemptId, learnerId);
    if (!attempt) throw new LearningAttemptServiceError('Attempt is unavailable.');
    if (attempt.status !== 'in_progress') throw new LearningAttemptServiceError('Attempt has already been submitted or expired.');

    const assessment = await this.repository.getAssessmentVersion(attempt.assessmentId, attempt.assessmentVersion);
    if (!assessment) throw new LearningAttemptServiceError('The assessment version for this attempt is unavailable.');

    const submittedAt = this.now();
    const grade = gradeAttempt(assessment, attempt, responses, submittedAt);
    const auditEvent: LearningAuditEvent = {
      id: this.createId(),
      actorId: learnerId,
      entityType: 'assessment_attempt',
      entityId: attempt.id,
      action: 'attempt_submitted',
      occurredAt: submittedAt,
      metadata: { assessmentId: assessment.id, assessmentVersion: assessment.version },
    };

    const saved = await this.repository.submitAttemptOnce(attempt.id, learnerId, grade, submittedAt, auditEvent);
    if (!saved) throw new LearningAttemptServiceError('Attempt submission was already processed. Refresh your results.');
    return grade;
  }
}
