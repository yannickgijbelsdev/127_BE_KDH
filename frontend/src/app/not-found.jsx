import Link from 'next/link';

export const metadata = { title: 'Page not found | 127', robots: { index: false } };

export default function NotFound() {
  return (
    <div className="k-site">
      <main>
        <section className="k-frame k-toolview">
          <div className="k-toolview-in k-notfound">
            <h1>This page does not exist</h1>
            <p style={{ marginTop: 24 }}><Link href="/" className="k-btn k-btn-light">All tools</Link></p>
          </div>
        </section>
      </main>
    </div>
  );
}
