import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About ExamMate',
  description: 'Learn what ExamMate does, how its study tools work and where the platform is headed.',
};

export default function AboutPage() {
  return (
    <main className="marketing about-page">
      <header className="site-header"><a className="brand" href="/"><img src="/icon-256.png" alt="" width="38" height="38" /><span>ExamMate</span></a><nav className="main-nav" aria-label="Main navigation"><a className="active" href="/about">About</a><a href="/#how-it-works">How it works</a><a href="/#features">What you can do</a></nav><div className="header-actions"><a className="text-link" href="/study">Open app</a><a className="button button-dark button-small" href="/download">Download app <span>↗</span></a></div></header>
      <section className="about-hero"><p className="eyebrow"><span className="eyebrow-dot" /> GET TO KNOW EXAMMATE</p><h1>Learning should feel<br /><em>less like a struggle.</em></h1><p>ExamMate is a study companion built to make it easier to work through questions, understand explanations and keep learning at a pace that works for you.</p></section>
      <section className="about-story"><div className="section-index">01 / WHY WE EXIST</div><div><h2>Make the difficult<br />feel <em>approachable.</em></h2><p>Sometimes the hardest part of studying is not finding material. It is knowing how to work through it. Questions can feel overwhelming, explanations can be difficult to follow, and revision can become fragmented.</p><p>ExamMate brings practical tools together in one focused space: bring in a question, get an organised response, choose how you want to learn from it, and return to your work when you are ready.</p></div></section>
      <section className="about-method"><div className="section-index">02 / HOW IT WORKS</div><div className="method-list">
        <article><span>01</span><div><h3>Bring your material</h3><p>Photograph an exam question, import text or paste what you are working on.</p></div></article>
        <article><span>02</span><div><h3>Work through the answer</h3><p>Choose Quick or Learn mode to get an answer in the level of detail you need.</p></div></article>
        <article><span>03</span><div><h3>Listen and follow along</h3><p>Use the reading engine to hear explanations phrase by phrase, at a pace you can adjust.</p></div></article>
        <article><span>04</span><div><h3>Return to your progress</h3><p>Keep a history of your work so useful answers are easier to find again.</p></div></article>
      </div></section>
      <section className="about-future"><div className="section-index">03 / WHAT COMES NEXT</div><div><p className="eyebrow">A platform with room to grow</p><h2>More ways to<br /><em>learn, in one place.</em></h2><p>ExamMate is being developed as a wider learning platform. Over time, that can include structured lessons, guided revision, practice experiences and curated learning resources. We will introduce these carefully, with usefulness and quality ahead of feature count.</p><a className="button button-dark" href="/study">Explore the current app <span>→</span></a></div></section>
      <section className="about-cta"><p className="eyebrow">START WITH WHAT EXISTS TODAY</p><h2>Make your next<br /><em>study session count.</em></h2><div className="hero-actions"><a className="button button-dark" href="/download">Download ExamMate <span>↗</span></a><a className="button button-light" href="/">Back to home <span>→</span></a></div></section>
      <footer className="site-footer"><a className="brand brand-footer" href="/"><img src="/icon-256.png" alt="" width="30" height="30" /><span>ExamMate</span></a><span className="footer-note">A better way to work through what you are learning.</span><div className="footer-links"><a href="/">Home</a><a href="/download">Download</a><a href="/study">Open app</a></div><span className="copyright">© {new Date().getFullYear()} ExamMate. A GeeGee Co. product.</span></footer>
    </main>
  );
}
