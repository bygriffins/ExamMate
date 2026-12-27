import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Download ExamMate',
  description: 'Get ExamMate on your phone.',
};

const owner = process.env.VERCEL_GIT_REPO_OWNER;
const repo = process.env.VERCEL_GIT_REPO_SLUG;
const APK_URL =
  process.env.NEXT_PUBLIC_APK_URL ||
  (owner && repo ? `https://github.com/${owner}/${repo}/releases/latest/download/ExamMate.apk` : '');
const SUPPORT_URL = process.env.NEXT_PUBLIC_SUPPORT_URL || '';

export default function Download() {
  return (
    <main className="em-site em-download-page">
      <header className="em-header">
        <a className="em-wordmark" href="/"><span className="em-mark">e.</span><span>exammate</span></a>
        <nav aria-label="Main navigation"><a href="/">Home</a><a href="/study">Study</a><a className="is-current" href="/download">Get the app</a></nav>
        <a className="em-header-cta" href="/app">Open ExamMate <span>↗</span></a>
      </header>
      <section className="em-download-content">
        <p className="em-kicker"><i/> TAKE YOUR STUDY DESK WITH YOU</p>
        <h1>Study wherever<br/><em>you are.</em></h1>
        <p>Install ExamMate on Android, or open the study workspace in your browser. Your next session is a few steps away.</p>
        {APK_URL ? <a className="em-button em-button-ink" href={APK_URL}>Download for Android <span>↗</span></a> : <p className="em-download-notice">The Android download link is not set up yet.</p>}
        <div className="em-download-steps"><article><b>01</b><div><strong>Download the file</strong><p>Open the APK from Chrome Downloads or your phone's Files app.</p></div></article><article><b>02</b><div><strong>Install ExamMate</strong><p>If prompted, allow your browser or file manager to install the app.</p></div></article><article><b>03</b><div><strong>Activate your access</strong><p>Open ExamMate and enter the licence key you received. You only need to do this once on that device.</p></div></article></div>
        <div className="em-download-browser"><span>NO INSTALLATION?</span><a href="/app">Open the web app instead ↗</a></div>
        {SUPPORT_URL && <a className="em-text-link" href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">Need a licence? Contact support ↗</a>}
      </section>
      <footer className="em-footer"><a className="em-wordmark" href="/"><span className="em-mark">e.</span><span>exammate</span></a><span>Learning, one question at a time.</span><div><a href="/">Home</a><a href="/study">Study</a><a href="/app">Open app</a></div><small>© {new Date().getFullYear()} ExamMate · A GeeGee Co. product</small></footer>
    </main>
  );
}
