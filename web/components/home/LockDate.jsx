export default function LockDate() {
  return (
    <section className="lock" id="lock">
      <div>
        <h2>Lock in the date</h2>
        <h3>When</h3>
        <p>Monday, 15 February 2027, 10 AM to 1 PM.<br />Reach early for a good seat.</p>
        <h3>Where</h3>
        <p>Rajiv Gandhi Indoor Stadium,<br />Kadavanthra, Ernakulam</p>
        <h3>Who</h3>
        <p>You, if you're 18 to 35. And your crew.</p>
        <a className="btn" href="https://www.google.com/maps/search/?api=1&amp;query=Rajiv+Gandhi+Indoor+Stadium+Kochi" target="_blank" rel="noopener">Open in Google Maps</a>
      </div>
      <div className="cal" data-play="" aria-hidden="true">
        <div><b>15</b><i>Monday</i></div>
        <svg viewBox="0 0 100 74" preserveAspectRatio="none">
          <path pathLength="1" vectorEffect="none" d="M60 4C20-2 0 18 3 40S36 74 62 68 100 44 94 24 66 2 42 8" />
        </svg>
        <div className="old" style={{ '--n': '2' }}><b>14</b><i>Sunday</i></div>
        <div className="old" style={{ '--n': '1' }}><b>13</b><i>Saturday</i></div>
        <div className="old" style={{ '--n': '0' }}><b>12</b><i>Friday</i></div>
      </div>
    </section>
  );
}
