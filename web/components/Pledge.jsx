'use client';
import { useState } from 'react';
import { confetti, usePops } from '@/lib/popEffects';
import BackLink from './BackLink';
import RegisterLink from './RegisterLink';

export default function Pledge() {
  const [joined, setJoined] = useState(false);
  const [racing, setRacing] = useState(false);
  usePops();

  // The heart races and confetti flies. Nothing is sent or counted
  const join = (e) => {
    confetti(e.currentTarget, 110);
    setJoined(true);
    setRacing(true);
    setTimeout(() => setRacing(false), 2200);
  };

  return (
    <main>
      <section className="pledge">
        <svg className={racing ? 'heart in' : 'heart'} viewBox="0 0 48 48" aria-hidden="true">
          <path d="M24 42C10 32 5 25 5 17a10 10 0 0 1 19-5 10 10 0 0 1 19 5c0 8-5 15-19 25Z" />
        </svg>
        <BackLink />
        <p className="tape">One pledge. Thousands of voices.</p>
        <h1><span style={{ '--n': '0' }}>I choose life.</span><span style={{ '--n': '1' }}>I say no to drugs.</span><span style={{ '--n': '2' }}>I've got my friends' backs.</span></h1>
        <p className="day">On 15 February, we say it as one, loud enough for all of Keralam.</p>
        <button className="btn" type="button" onClick={join}>{joined ? "We're in this together!" : "I'm in"}</button>
      </section>
      <section className="gifts">
        <div>
          <h2>What you'll walk away with</h2>
          <img src="/images/jumping-girl.webp" alt="" width="760" height="1116" />
        </div>
        <div>
          <ul>
            <li className="pop" style={{ '--n': '0', '--c': '#c4126f' }}>
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <circle cx="24" cy="24" r="23" />
                <path pathLength="1" d="m13 25 8 8 15-18" />
              </svg>
              <div>
                <h3>A calmer headspace</h3>
                <p>to handle everything life throws at you.</p>
              </div>
            </li>
            <li className="pop" style={{ '--n': '1', '--c': '#0b6b80' }}>
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <circle cx="24" cy="24" r="23" />
                <path pathLength="1" d="m13 25 8 8 15-18" />
              </svg>
              <div>
                <h3>Sharper clarity</h3>
                <p>when it's time to choose.</p>
              </div>
            </li>
            <li className="pop" style={{ '--n': '2', '--c': '#b8420c' }}>
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <circle cx="24" cy="24" r="23" />
                <path pathLength="1" d="m13 25 8 8 15-18" />
              </svg>
              <div>
                <h3>A new POV</h3>
                <p>on failing and winning.</p>
              </div>
            </li>
            <li className="pop" style={{ '--n': '3', '--c': '#4a1085' }}>
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <circle cx="24" cy="24" r="23" />
                <path pathLength="1" d="m13 25 8 8 15-18" />
              </svg>
              <div>
                <h3>AI, decoded</h3>
                <p>what it is, what it can do, and what it can't.</p>
              </div>
            </li>
          </ul>
          <div className="end"><RegisterLink /><BackLink /></div>
        </div>
      </section>
    </main>
  );
}
