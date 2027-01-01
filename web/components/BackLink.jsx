'use client';

/** Goes to the home page, which then reopens where it was left (see lib/homeEffects.js). */
export default function BackLink({ children = 'Back' }) {
  const remember = () => { try { sessionStorage.setItem('vibes-back', '1'); } catch { /* storage is off */ } };
  return <a className="btn back" href="/" onClick={remember}>{children}</a>;
}
