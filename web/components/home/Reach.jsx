import Sky from './Sky';

const CLOUDS = [[52, 8, 38, 10, 40, 0.95], [30, 58, 34, 14, 52, 0.9], [78, 50, 32, 12, 36, 0.95]];

export default function Reach() {
  return (
    <section className="reach" id="reach">
      <Sky clouds={CLOUDS} />
      <h2>How to pull up</h2>
      <div className="lane">
        <div>
          <h3>By metro</h3>
          <p>Take the Kochi Metro and get off at Kadavanthra.</p>
        </div>
        <ol className="line" data-play="" style={{ '--c': '#0b6b80', '--to': '50%' }}>
          <li>Ernakulam South</li>
          <li className="here">Kadavanthra</li>
          <li>Elamkulam</li>
          <li className="ride" aria-hidden="true">
            <svg viewBox="0 0 170 86" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
              <path fill="#22a3b5" d="M4 24a10 10 0 0 1 10-10H128q30 2 38 46v8a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6Z" />
              <path fill="#fff" d="M4 56h161l1 6H4Z" />
              <g fill="#2b0a57">
                <rect x="14" y="24" width="22" height="22" rx="3" />
                <rect x="42" y="24" width="22" height="22" rx="3" />
                <rect x="70" y="24" width="22" height="22" rx="3" />
                <rect x="98" y="24" width="22" height="22" rx="3" />
                <path d="M128 24q18 3 25 22h-25Z" />
              </g>
              <circle cx="28" cy="76" r="8" fill="#1f0a40" />
              <circle cx="28" cy="76" r="3" fill="#fff" />
              <circle cx="58" cy="76" r="8" fill="#1f0a40" />
              <circle cx="58" cy="76" r="3" fill="#fff" />
              <circle cx="106" cy="76" r="8" fill="#1f0a40" />
              <circle cx="106" cy="76" r="3" fill="#fff" />
              <circle cx="136" cy="76" r="8" fill="#1f0a40" />
              <circle cx="136" cy="76" r="3" fill="#fff" />
            </svg>
          </li>
        </ol>
      </div>
      <div className="lane">
        <div>
          <h3>By train</h3>
          <p>Get down at Ernakulam Junction (South). Kadavanthra is the next metro stop from Ernakulam South.</p>
        </div>
        <ol className="line" data-play="" style={{ '--c': '#b8420c', '--to': '16.6%' }}>
          <li>Ernakulam Junction (South)</li>
          <li>Ernakulam South metro</li>
          <li className="here">Kadavanthra</li>
          <li className="ride" aria-hidden="true">
            <svg viewBox="0 0 170 86" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
              <rect x="4" y="18" width="78" height="54" rx="8" fill="#c4126f" />
              <path fill="#ee6a16" d="M88 18h54q18 6 24 34v20H88Z" />
              <path fill="#ffd22e" d="M4 54h78v7H4ZM88 54h78v7H88Z" />
              <path stroke="#1f0a40" strokeWidth="5" d="M80 66h10" />
              <g fill="#2b0a57">
                <rect x="13" y="27" width="16" height="18" rx="3" />
                <rect x="36" y="27" width="16" height="18" rx="3" />
                <rect x="59" y="27" width="16" height="18" rx="3" />
                <rect x="97" y="27" width="24" height="18" rx="3" />
                <path d="M130 27h10q9 4 13 18h-23Z" />
              </g>
              <circle cx="20" cy="76" r="8" fill="#1f0a40" />
              <circle cx="20" cy="76" r="3" fill="#fff" />
              <circle cx="64" cy="76" r="8" fill="#1f0a40" />
              <circle cx="64" cy="76" r="3" fill="#fff" />
              <circle cx="104" cy="76" r="8" fill="#1f0a40" />
              <circle cx="104" cy="76" r="3" fill="#fff" />
              <circle cx="146" cy="76" r="8" fill="#1f0a40" />
              <circle cx="146" cy="76" r="3" fill="#fff" />
            </svg>
          </li>
        </ol>
      </div>
      <div className="lane">
        <div>
          <h3>By bus or car</h3>
          <p>Head for Kadavanthra and <a href="https://www.google.com/maps/search/?api=1&amp;query=Rajiv+Gandhi+Indoor+Stadium+Kochi" target="_blank" rel="noopener">follow the map</a> to the stadium.</p>
        </div>
        <ol className="line" data-play="" style={{ '--c': '#4a1085', '--to': '83.3%' }}>
          <li>Your place</li>
          <li>Kadavanthra</li>
          <li className="here">The stadium</li>
          <li className="ride" aria-hidden="true">
            <svg viewBox="0 0 170 86" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
              <rect x="16" y="6" width="138" height="66" rx="12" fill="#4a1085" />
              <path fill="#ffd22e" d="M16 50h138v8H16Z" />
              <g fill="#d5eafc">
                <rect x="26" y="16" width="20" height="24" rx="3" />
                <rect x="52" y="16" width="20" height="24" rx="3" />
                <rect x="78" y="16" width="20" height="24" rx="3" />
                <rect x="104" y="16" width="16" height="52" rx="3" />
                <path d="M127 16h16a11 11 0 0 1 11 11v13h-27Z" />
              </g>
              <circle cx="46" cy="76" r="8" fill="#1f0a40" />
              <circle cx="46" cy="76" r="3" fill="#fff" />
              <circle cx="134" cy="76" r="8" fill="#1f0a40" />
              <circle cx="134" cy="76" r="3" fill="#fff" />
            </svg>
          </li>
        </ol>
      </div>
    </section>
  );
}
