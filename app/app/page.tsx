import App from '../../src/components/App';

export const metadata = {
  title: 'ExamMate App',
  description: 'Open your ExamMate study workspace.',
  robots: { index: false, follow: false },
};

export default function ExamMateAppPage() {
  return <App />;
}
