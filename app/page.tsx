import type { Metadata } from 'next';
import App from '../src/components/App';

export const metadata: Metadata = {
  title: 'ExamMate — Make every study session count',
  description: 'Turn exam questions into clear, organised answers. Study at your pace with guided reading, voice tools and saved work.',
};

export default function HomePage() {
  // Native builds open the existing study app directly. The hosted website gets the public homepage.
  if (process.env.EXAMMATE_NATIVE === '1') return <App />;

  return (
    <main className="marketing">
      <header className="site-header">
        <a className="brand" href="/" aria-label="ExamMate home"><img src="/icon-256.png" alt="" width="38" height="38" /><span>ExamMate</span></a>
        <nav className="main-nav" aria-label="Main navigation"><a href="/about">About</a><a href="#how-it-works">How it works</a><a href="#features">What you can do</a></nav>
        <div className="header-actions"><a className="text-link" href="/study">Open app</a><a className="button button-dark button-small" href="/download">Download app <span>↗</span></a></div>
      </header>
      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> A clearer way to study</p>
          <h1>Make every<br /><em>study session</em><br />count.</h1>
          <p className="hero-description">ExamMate turns the questions you are working on into clear, organised answers you can read, listen to and learn from — at your own pace.</p>
          <div className="hero-actions"><a className="button button-dark" href="/download">Get ExamMate <span>↗</span></a><a className="button button-light" href="/study">Open the study app <span>→</span></a></div>
          <p className="hero-note">Start on the web. Take your study sessions with you on mobile.</p>
        </div>
        <div className="hero-visual" aria-label="A preview of the ExamMate study experience">
          <div className="visual-topline"><span>EXAMMATE / STUDY MODE</span><span>01 — 03</span></div>
          <div className="paper-stack">
            <div className="paper paper-back"><span className="paper-kicker">YOUR WORKSPACE</span><div className="paper-lines"><i/><i/><i/><i/></div></div>
            <div className="paper paper-front">
              <div className="paper-heading"><span className="paper-kicker">QUESTION 01 · BIOLOGY</span><span className="paper-mark">EM.</span></div>
              <h2>Explain the process of photosynthesis.</h2><div className="answer-rule" />
              <p className="answer-label">A CLEARER EXPLANATION</p>
              <p className="answer-copy">Photosynthesis is the process by which green plants use light energy to convert carbon dioxide and water into glucose and oxygen.</p>
              <div className="paper-footer"><span>LEARN MODE</span><span>01 / 04</span></div>
            </div>
            <div className="listen-card"><div className="listen-icon">Ⅱ</div><div className="listen-copy"><strong>Listen as you learn</strong><span>Phrase-by-phrase reading</span></div><div className="sound-bars"><i/><i/><i/><i/><i/></div></div>
          </div>
          <div className="visual-caption"><span>FROM QUESTION TO UNDERSTANDING</span><span>SCROLL TO EXPLORE ↓</span></div>
        </div>
      </section>
      <section className="proof-strip"><span>LESS CLUTTER.</span><span>MORE CLARITY.</span><span>BETTER STUDY SESSIONS.</span></section>
      <section className="intro-section" id="how-it-works">
        <div className="section-index">01 / THE IDEA</div>
        <div className="intro-content"><p className="eyebrow">Study with more intention</p><h2>Good studying is not just about finding an answer. It is about <em>understanding it.</em></h2><p>Whether you are working through a past paper, revising a difficult topic or trying to make sense of a long explanation, ExamMate helps you slow things down and stay with the material.</p></div>
      </section>
      <section className="feature-section" id="features">
        <div className="section-heading"><div><div className="section-index">02 / YOUR STUDY TOOLKIT</div><h2>Built around the<br /><em>way you learn.</em></h2></div><p>A focused set of tools for turning study material into something easier to work through.</p></div>
        <div className="feature-grid">
          <article className="feature-card feature-large"><div className="feature-number">01</div><div className="feature-symbol">▧</div><h3>Start with a question.</h3><p>Photograph an exam question or bring in text. ExamMate helps turn it into an organised answer you can work through.</p><span className="feature-tag">PHOTO · TEXT · IMPORT</span></article>
          <article className="feature-card"><div className="feature-number">02</div><div className="feature-symbol">Aa</div><h3>Choose your pace.</h3><p>Use Quick mode for a concise response, or Learn mode when you want more explanation.</p><span className="feature-tag">QUICK · LEARN</span></article>
          <article className="feature-card"><div className="feature-number">03</div><div className="feature-symbol">≋</div><h3>Read with your ears.</h3><p>Listen phrase by phrase, adjust the pace and follow along as you write or revise.</p><span className="feature-tag">VOICE · READING</span></article>
          <article className="feature-card"><div className="feature-number">04</div><div className="feature-symbol">↗</div><h3>Pick up where you left off.</h3><p>Keep previous work in your history and return to the answers you want to revisit.</p><span className="feature-tag">SAVED HISTORY</span></article>
        </div>
      </section>
      <section className="closing-section"><div className="closing-mark">EM.</div><p className="eyebrow">Your next study session starts here</p><h2>Bring the question.<br /><em>We’ll help with the rest.</em></h2><div className="hero-actions"><a className="button button-paper" href="/download">Download ExamMate <span>↗</span></a><a className="button button-outline-light" href="/study">Open the web app <span>→</span></a></div></section>
      <footer className="site-footer"><a className="brand brand-footer" href="/"><img src="/icon-256.png" alt="" width="30" height="30" /><span>ExamMate</span></a><span className="footer-note">A better way to work through what you are learning.</span><div className="footer-links"><a href="/about">About</a><a href="/download">Download</a><a href="/study">Open app</a></div><span className="copyright">© {new Date().getFullYear()} ExamMate. A GeeGee Co. product.</span></footer>
    </main>
  );
}
