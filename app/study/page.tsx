import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ExamMate Study — A better way to work through questions',
  description: 'Discover ExamMate Study: bring in a question, explore clear explanations, listen as you learn and return to your work.',
};

export default function StudyProductPage() {
  return (
    <main className="em-site em-study-page">
      <header className="em-header">
        <a className="em-wordmark" href="/"><span className="em-mark">e.</span><span>exammate</span></a>
        <nav aria-label="Main navigation"><a href="/">Home</a><a className="is-current" href="/study">Study</a><a href="/download">Get the app</a></nav>
        <a className="em-header-cta" href="/app">Open ExamMate <span>↗</span></a>
      </header>

      <section className="em-study-intro">
        <div className="em-study-side"><span>EXAMMATE / 01</span><span>THE STUDY PRODUCT</span><span>BUILT TO HELP YOU LEARN</span></div>
        <div className="em-study-title"><p className="em-kicker"><i/> MEET EXAMMATE STUDY</p><h1>Don't stop<br/>at the <em>answer.</em></h1><p>Bring the question you are working on. Get a clear response. Then take the time to understand it.</p><div className="em-actions"><a className="em-button em-button-ink" href="/app">Open the study app <span>↗</span></a><a className="em-underlink" href="/download">Download for Android <span>→</span></a></div></div>
        <div className="em-study-visual">
          <div className="em-visual-rail"><span>EXAMMATE STUDY</span><span>YOUR WORKSPACE</span></div>
          <div className="em-work-card">
            <div className="em-work-top"><span>QUESTION / 001</span><span>✳</span></div>
            <p className="em-work-topic">MATHEMATICS · ALGEBRA</p>
            <h2>Solve for x:<br/><em>3x + 5 = 20</em></h2>
            <div className="em-work-divider"><span>LEARN MODE</span><span>EXPLANATION</span></div>
            <p className="em-work-copy">Start by isolating the term containing x. Subtract 5 from both sides, then divide by 3.</p>
            <div className="em-work-steps"><span>3x + 5 = 20</span><span>3x = 15</span><strong>x = 5</strong></div>
            <div className="em-work-controls"><span>Ⅱ &nbsp; Listen to explanation</span><span>01:24</span></div>
          </div>
          <div className="em-margin-note">one step<br/>at a time.</div>
          <span className="em-visual-caption">A STUDY SESSION, MADE MORE HUMAN.</span>
        </div>
      </section>

      <section className="em-process">
        <div className="em-section-label"><span>01 / THE PROCESS</span><span>FROM QUESTION TO CLARITY</span></div>
        <div className="em-process-grid">
          <article id="questions"><span>01</span><h2>Bring the<br/><em>question.</em></h2><p>Photograph an exam question, import text or paste what you are working on. Start from the material in front of you.</p></article>
          <article id="understand"><span>02</span><h2>Work through<br/><em>the answer.</em></h2><p>Choose Quick for a concise response or Learn when you want a fuller explanation. Follow the reasoning, not just the result.</p></article>
          <article id="listen"><span>03</span><h2>Make time<br/><em>to listen.</em></h2><p>Hear explanations phrase by phrase, adjust the reading speed and follow along as you revise.</p></article>
        </div>
      </section>

      <section className="em-study-details">
        <div className="em-detail-heading"><span>02 / YOUR STUDY SPACE</span><h2>Less hunting<br/>for answers.<br/><em>More time learning.</em></h2></div>
        <div className="em-detail-list">
          <article><b>A</b><div><h3>Quick and Learn modes</h3><p>Choose the depth that suits the moment — a quick response or a more guided explanation.</p></div></article>
          <article><b>B</b><div><h3>Listening that follows the words</h3><p>Listen phrase by phrase, adjust the pace and stay with the explanation as it unfolds.</p></div></article>
          <article><b>C</b><div><h3>Your work, kept close</h3><p>Revisit previous answers through your history instead of starting from scratch every time.</p></div></article>
          <article><b>D</b><div><h3>A focused place to study</h3><p>Settings let you shape the reading and appearance to suit the way you work.</p></div></article>
        </div>
      </section>

      <section className="em-study-note"><span>03 / WHAT WE'RE BUILDING TOWARDS</span><div><h2>Study is just<br/>the <em>beginning.</em></h2><p>ExamMate is being developed as a wider learning platform. The current study app is the first product — a foundation for future lessons, guided revision and practice experiences. We will add these with care, one useful step at a time.</p><a className="em-text-link" href="/app">Try the current study app <span>↗</span></a></div></section>
      <section className="em-study-cta"><p className="em-kicker">READY WHEN YOU ARE</p><h2>Make your next<br/><em>question count.</em></h2><div className="em-actions"><a className="em-button em-button-paper" href="/app">Open ExamMate <span>↗</span></a><a className="em-underlink em-underlink-light" href="/download">Get the Android app <span>→</span></a></div></section>
      <footer className="em-footer"><a className="em-wordmark" href="/"><span className="em-mark">e.</span><span>exammate</span></a><span>Learning, one question at a time.</span><div><a href="/">Home</a><a href="/download">Download</a><a href="/app">Open app</a></div><small>© {new Date().getFullYear()} ExamMate · A GeeGee Co. product</small></footer>
    </main>
  );
}
