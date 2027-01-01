import { STOPS } from '@/lib/content';
import { icons } from '@/lib/icons';
import Boat from './Boat';

export default function Trail() {
  return (
    <section className="days" id="days" aria-label="The five vibes">
      <ol className="trail" id="trail">
        <li aria-hidden="true">
          <svg className="river">
            <path className="bed" />
            <path className="done" />
          </svg>
          <div className="boat">
            <Boat />
          </div>
        </li>
        {STOPS.map((stop) => (
          <li key={stop.title} className={stop.page ? 'stop link' : 'stop'} id={stop.id}>
            <div className="dot">
              <svg viewBox="0 0 48 48" aria-hidden="true" dangerouslySetInnerHTML={{ __html: icons[stop.icon] }} />
            </div>
            <div className="info">
              <h3>{stop.title}</h3>
              <p>{stop.text}</p>
              {stop.page && <a className="more" href={stop.page}>{stop.more}</a>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
