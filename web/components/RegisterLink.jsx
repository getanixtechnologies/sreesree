// Links between pages are plain <a> tags on purpose: a full page load lets the home page
// remember where you were and return you there (see lib/homeEffects.js).
export function Arrow() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7" /></svg>;
}

export default function RegisterLink() {
  return <a className="btn reg" href="/register">Register now!<Arrow /></a>;
}
