'use client';
import { useState } from 'react';
import { QUESTIONS } from '@/lib/content';

export default function Faq() {
  const [open, setOpen] = useState(null); // one door at a time
  return (
    <section className="faq" id="faq">
      <h2>Bet you're wondering</h2>
      <p>Knock on a door to open it.</p>
      <ul className="cards" id="cards">
        {QUESTIONS.map(({ q, a, color, light }, i) => (
          <li key={q} style={{ '--c': color, ...(light && { '--on': '#2b0a57', '--knob': '#c4126f' }) }}>
            <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
              <span className="q">{q}</span>
              <span className="a" aria-hidden={open !== i}><b>{a}</b></span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
