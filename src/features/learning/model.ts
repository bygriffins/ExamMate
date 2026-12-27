/**
 * ExamMate-owned learning domain.
 *
 * These types are deliberately independent of QTI, H5P, the database provider,
 * and the current licence/device model. External formats are adapters, not
 * the canonical source of truth.
 */

export type ContentStatus = 'draft' | 'in_review' | 'published' | 'archived';

export interface LearningCourse {
  id: string;
  title: string;
  description: string;
  curriculumCode: string;
  subjectId: string;
  status: ContentStatus;
  version: number;
}

export interface LearningLesson {
  id: string;
  courseId: string;
  title: string;
  body: string;
  sequence: number;
  status: ContentStatus;
}

export interface MultipleChoiceOption {
  id: string;
  text: string;
}

export interface MultipleChoiceItem {
  id: string;
  type: 'multiple_choice';
  prompt: string;
  options: MultipleChoiceOption[];
  correctOptionId: string;
  points: number;
  explanation?: string;
}

export type AssessmentItem = MultipleChoiceItem;

export type CandidateAssessmentItem = Omit<MultipleChoiceItem, 'correctOptionId'>;

export interface AssessmentDefinition {
  id: string;
  title: string;
  status: ContentStatus;
  durationSeconds: number;
  maxAttempts: number;
  items: AssessmentItem[];
  version: number;
}

export interface CandidateAssessment {
  id: string;
  title: string;
  durationSeconds: number;
  version: number;
  items: CandidateAssessmentItem[];
}

export type AttemptStatus = 'in_progress' | 'submitted' | 'expired';

export interface AssessmentAttempt {
  id: string;
  assessmentId: string;
  assessmentVersion: number;
  learnerId: string;
  status: AttemptStatus;
  startedAt: number;
  expiresAt: number;
  submittedAt?: number;
}

export interface AttemptResponse {
  itemId: string;
  selectedOptionId: string;
}

export interface ItemGrade {
  itemId: string;
  earnedPoints: number;
  possiblePoints: number;
  correct: boolean;
}

export interface AttemptGrade {
  attemptId: string;
  earnedPoints: number;
  possiblePoints: number;
  percentage: number;
  submittedAt: number;
  items: ItemGrade[];
}
