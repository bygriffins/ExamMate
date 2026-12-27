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
    <>
      <div className="bg" aria-hidden="true" />
      <main className="auth">
        <section className="glass auth-card dl">
          <div className="logo"><img src="/icon-256.png" alt="" width={84} height={84} /></div>
          <h1>ExamMate</h1>
          <p className="sub">Bring a question. Get a clearer answer. Study at your own pace.</p>
          <h2 className="dl-platform" style={{ fontSize: 19, fontWeight: 700, letterSpacing: '-0.02em' }}>On Android</h2>
          {APK_URL ? <a className="btn primary lg" href={APK_URL}>Download for Android</a> : <p className="notice">The Android download link is not set up yet.</p>}
          <ol className="steps">
            <li><span className="step-num">1</span><div><b>Download and open the file</b><p>Open it from Chrome&rsquo;s Downloads or the Files app.</p></div></li>
            <li><span className="step-num">2</span><div><b>Install ExamMate</b><p>If your phone asks, allow installs from the app you used to download the file.</p></div></li>
            <li><span className="step-num">3</span><div><b>Activate your access</b><p>Open ExamMate and enter the licence key you received. You only need to do this once on that device.</p></div></li>
          </ol>
          <h2 className="dl-platform" style={{ fontSize: 19, fontWeight: 700, letterSpacing: '-0.02em', marginTop: 10 }}>On iPhone</h2>
          <p className="notice">Open the web app in Safari, then use Share → Add to Home Screen to keep ExamMate on your home screen.</p>
          <a className="btn secondary lg" href="/study">Open ExamMate in Safari</a>
          <a className="link" href="/study">Prefer the browser? Open the web version</a>
          {SUPPORT_URL && <a className="link" href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">Need a licence? Contact support</a>}
          <a className="link" href="/">Back to ExamMate</a>
        </section>
      </main>
    </>
  );
}
