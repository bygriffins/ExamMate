import type { Metadata } from 'next';
import App from '../src/components/App';

export const metadata: Metadata = {
  title: 'ExamMate — Learn beyond the answer',
  description: 'A study companion that helps you work through questions, understand explanations and build better study habits.',
};

export default function HomePage() {
  // Native Android and iOS builds continue to open the actual study app.
  if (process.env.EXAMMATE_NATIVE === '1') return <App />;

  return (
    <main className="em-site em-home">
      <header className="em-header">
        <a className="em-wordmark" href="/" aria-label="ExamMate home"><span className="em-mark">e.</span><span>exammate</span></a>
        <nav aria-label="Main navigation"><a className="is-current" href="/">Home</a><a href="/study">Study</a><a href="/download">Get the app</a></nav>
        <a className="em-header-cta" href="/app">Open ExamMate <span>↗</span></a>
      </header>

      <section className="em-home-hero">
        <div className="em-hero-meta"><span>AN INDEPENDENT STUDY COMPANION</span><span>01 / INTRODUCTION</span></div>
        <div className="em-hero-grid">
          <div className="em-hero-copy">
            <p className="em-kicker"><i /> Make room for understanding</p>
            <h1>Learning is<br/>a practice.<br/><em>Make it yours.</em></h1>
            <p className="em-lede">ExamMate helps you move beyond getting an answer. Work through questions, follow clear explanations and learn at a pace that feels right.</p>
            <div className="em-actions"><a className="em-button em-button-ink" href="/study">Discover ExamMate Study <span>↗</span></a><a className="em-underlink" href="/download">Get the app <span>→</span></a></div>
          </div>
          <div className="em-composition" aria-label="An editorial illustration of a question being worked through">
            <div className="em-composition-label"><span>FIELD NOTES / 001</span><span>THE STUDY DESK</span></div>
            <div className="em-sheet em-sheet-back"><span>THINK IT THROUGH</span><div className="em-pencil-lines"><i/><i/><i/><i/><i/></div><b>02</b></div>
            <div className="em-sheet em-sheet-main">
              <div className="em-sheet-top"><span>EXAMMATE STUDY</span><span>01—04</span></div>
              <p className="em-subject">BIOLOGY / QUESTION 01</p>
              <h2>What makes a plant grow?</h2>
              <div className="em-answer-rule"/>
              <p className="em-answer-kicker">WORK THROUGH THE IDEA</p>
              <p className="em-answer-text">Photosynthesis turns light energy into chemical energy. A process worth understanding, not just memorising.</p>
              <div className="em-sheet-bottom"><span>LEARN MODE</span><span className="em-handnote">take your time ↗</span></div>
            </div>
            <div className="em-stamp">READ<br/>LISTEN<br/>LEARN</div>
            <div className="em-composition-foot"><span>QUESTIONS ARE A STARTING POINT.</span><span>NOT THE FINISH LINE.</span></div>
          </div>
        </div>
        <div className="em-hero-foot"><span>BUILT FOR THE WAY YOU STUDY</span><span>SCROLL TO EXPLORE ↓</span></div>
      </section>

      <section className="em-manifesto">
        <p className="em-kicker">THE EXAMMATE IDEA / 02</p>
        <div><h2>An answer can help.<br/><em>Understanding takes you further.</em></h2><p>Studying is full of small moments: a question you cannot quite solve, an explanation that needs another pass, an idea that finally clicks. ExamMate is being built for those moments — with practical tools that help you stay curious and keep moving.</p><a className="em-text-link" href="/study">Meet your study companion <span>↗</span></a></div>
      </section>

      <section className="em-index-section">
        <div className="em-index-heading"><span>03 / THE PLATFORM</span><h2>One place to<br/><em>work things out.</em></h2></div>
        <div className="em-index-list">
          <a href="/study#questions"><span>01</span><strong>Start with a question</strong><small>Bring in a photo or text and turn it into something you can work through.</small><b>↗</b></a>
          <a href="/study#understand"><span>02</span><strong>Find your way to understanding</strong><small>Choose a concise answer or a more detailed explanation.</small><b>↗</b></a>
          <a href="/study#listen"><span>03</span><strong>Read. Listen. Follow along.</strong><small>Listen phrase by phrase and move at a pace that works for you.</small><b>↗</b></a>
        </div>
      </section>

      <section className="em-home-end"><span className="em-kicker">YOUR NEXT PAGE IS A BLANK ONE.</span><h2>Bring a question.<br/><em>See where it takes you.</em></h2><a className="em-button em-button-paper" href="/app">Open the study app <span>↗</span></a></section>
      <footer className="em-footer"><a className="em-wordmark" href="/"><span className="em-mark">e.</span><span>exammate</span></a><span>Learning, one question at a time.</span><div><a href="/study">Study</a><a href="/download">Download</a><a href="/app">Open app</a></div><small>© {new Date().getFullYear()} ExamMate · A GeeGee Co. product</small></footer>
    </main>
  );
}
