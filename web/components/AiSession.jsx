'use client';
import { useEffect, useRef, useState } from 'react';
import { confetti, usePops } from '@/lib/popEffects';
import BackLink from './BackLink';
import RegisterLink from './RegisterLink';

export default function AiSession() {
  const [inCharge, setInCharge] = useState(false);
  const [hopping, setHopping] = useState(false);
  const bot = useRef(null), eyes = useRef(null);
  usePops();

  // The robot watches the pointer
  useEffect(() => {
    const look = (e) => {
      const b = bot.current.getBoundingClientRect();
      const x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height * 0.45;
      const d = Math.hypot(x, y) || 1, k = Math.min(1, d / 160);
      eyes.current.setAttribute('transform', `translate(${(x / d) * 13 * k} ${(y / d) * 9 * k})`);
    };
    addEventListener('pointermove', look, { passive: true });
    return () => removeEventListener('pointermove', look);
  }, []);

  const flip = (e) => {
    if (!inCharge) confetti(e.currentTarget);
    setInCharge(!inCharge);
  };

  return (
    <main>
      <section className="stage">
        <BackLink />
        <div>
          <h1>Global AI minds.<br />Live on stage!</h1>
          <p>World-renowned AI speakers on using it responsibly.</p>
        </div>
        <button
          ref={bot} className={hopping ? 'bot hop' : 'bot'} type="button" aria-label="Friendly robot. Tap to make it jump"
          onClick={() => setHopping(true)} onAnimationEnd={(e) => e.animationName === 'ai-hop' && setHopping(false)}
        >
          <svg viewBox="0 0 240 230" aria-hidden="true">
            <g stroke="#1f0a40" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M120 46V20M22 98v38M218 98v38M88 190v26M152 190v26" fill="none" />
              <circle cx="120" cy="17" r="12" fill="#ffd22e" />
              <rect x="38" y="46" width="164" height="146" rx="42" fill="#7cc4ee" />
              <rect x="60" y="72" width="120" height="82" rx="32" fill="#fff" />
              <path d="M98 132q22 18 44 0" fill="none" />
            </g>
            <g className="lids">
              <g ref={eyes} fill="#1f0a40">
                <circle cx="96" cy="104" r="10" />
                <circle cx="144" cy="104" r="10" />
              </g>
            </g>
            <path d="M96 173h48" stroke="#c4126f" strokeWidth="9" strokeLinecap="round" />
          </svg>
        </button>
        <div className="asks">
          <div className="pop">
            <p className="tape">Is AI taking my job, or making it?</p>
          </div>
          <div className="pop" style={{ '--n': '1' }}>
            <p className="tape">How do I spot the fakes?</p>
          </div>
          <div className="pop" style={{ '--n': '2' }}>
            <p className="tape">What should stay human?</p>
          </div>
        </div>
      </section>
      <section className="lead">
        <div>
          <h2>AI moves fast.<br />Let's lead it.</h2>
          <p>AI already lives in our pockets. Every generation gets a new tool. We get to decide how ours is used.</p>
        </div>
        <div className="rules">
          <div className="pop" style={{ '--c': '#0b6b80' }}>
            <h3>Verify it</h3>
            <p>Real or fake? Find out before you hit forward.</p>
          </div>
          <div className="pop" style={{ '--c': '#c4126f' }}>
            <h3>Own it</h3>
            <p>Use AI to level up, not skip learning. Credit it when it helps.</p>
          </div>
          <div className="pop" style={{ '--c': '#ee6a16' }}>
            <h3>Stay kind</h3>
            <p>No deepfakes. No leaking your friend's private stuff.</p>
          </div>
        </div>
      </section>
      <section className="flip">
        <h2>Am I running AI,<br />or is AI running me?</h2>
        <button type="button" aria-pressed={inCharge} onClick={flip}><span>{inCharge ? 'I run AI' : 'AI runs me'}</span></button>
      </section>
      <section className="crews">
        <h2>Different grind. Same pressure.</h2>
        <ul>
          <li className="pop" style={{ '--c': '#4a1085' }}>
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <circle cx="24" cy="24" r="23" fill="#fff" stroke="none" />
              <path fill="#7cc4ee" d="M14 23v8c0 3 4 6 10 6s10-3 10-6v-8" />
              <path fill="#ffd22e" d="M24 11 5 20l19 9 19-9Z" />
              <path d="M39 22v11" />
            </svg>
            <h3>Campus crew</h3>
            <p>Stay chill through results and placements. Zero exams, zero marks.</p>
          </li>
          <li className="pop" style={{ '--c': '#0b6b80', '--n': '1' }}>
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <circle cx="24" cy="24" r="23" fill="#fff" stroke="none" />
              <rect x="11" y="12" width="26" height="18" rx="3" fill="#ea6078" />
              <path fill="#ffd22e" d="M7 34h34l-3 4H10Z" />
              <path d="m20 18-3 3 3 3M28 18l3 3-3 3" />
            </svg>
            <h3>Techies & young pros</h3>
            <p>Sprints, targets, late calls. Log off for one morning and actually reset.</p>
          </li>
          <li className="pop" style={{ '--c': '#b8420c', '--n': '2' }}>
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <circle cx="24" cy="24" r="23" fill="#fff" stroke="none" />
              <path fill="#ea6078" d="M24 16c-4-3-9-4-14-3v20c5-1 10 0 14 3Z" />
              <path fill="#7cc4ee" d="M24 16c4-3 9-4 14-3v20c-5-1-10 0-14 3Z" />
              <path d="M14 19l6 1M14 24l6 1M34 19l-6 1M34 24l-6 1" />
            </svg>
            <h3>Exam warriors</h3>
            <p>PSC, UPSC, SSC, banking. You grind your memory daily. Now train your calm.</p>
          </li>
        </ul>
        <div className="end">
          <p className="tape">Bring your class, team or batch.</p>
          <RegisterLink />
          <BackLink />
        </div>
      </section>
    </main>
  );
}
