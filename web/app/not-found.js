export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <main style={{ minHeight: '100svh', display: 'grid', placeContent: 'center', gap: 16, padding: 24, textAlign: 'center', background: '#4a1085', color: '#fff', fontFamily: 'var(--font-montserrat)' }}>
      <h1 style={{ margin: 0, color: '#ffd22e', font: '400 3.4rem/1.1 var(--font-caveat)' }}>This page took the wrong metro.</h1>
      <p style={{ margin: 0 }}><a href="/" style={{ color: '#fff' }}>Back to Vibes 2.0</a></p>
    </main>
  );
}
