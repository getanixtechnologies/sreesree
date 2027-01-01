import { WORRIES } from '@/lib/content';

export default function Battery() {
  return (
    <section className="low" id="low">
      <div className="meter">
        <p className="pct" role="img" aria-label="12% left"><span id="pct">12</span>% left</p>
        <div className="cell" aria-hidden="true"><i /></div>
        <h2><span>Your phone gets a full recharge nightly.</span> <em>But when do you?</em></h2>
      </div>
      <div className="chat">
        <h3 className="tape">Lowkey relatable?</h3>
        <ol id="chat">
          {WORRIES.map((worry) => <li key={worry}><div className="msg"><span>{worry}</span></div></li>)}
        </ol>
        <p className="deal rise"><b>Bestie, it's not just you.</b>And no one ever taught us how to deal.</p>
      </div>
    </section>
  );
}
