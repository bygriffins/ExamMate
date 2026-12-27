import type { Metadata } from 'next';
import App from '../../src/components/App';

export const metadata: Metadata = {
  title: 'Open ExamMate',
  description: 'Open your ExamMate study workspace.',
  robots: { index: false, follow: false },
};

export default function StudyPage() {
  return <App />;
}
