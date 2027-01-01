import { cities, layouts } from '@/lib/cities';
import RegisterLink from '../RegisterLink';
import Sky from './Sky';

const CLOUDS = [[-8, 6, 34, 16, 48, 0.8], [66, 3, 36, 14, 42, 0.85], [30, 38, 34, 20, 56, 0.6], [-6, 70, 38, 18, 50, 0.75], [70, 74, 36, 14, 44, 0.85]];
const STAR = 'M' + Array.from({ length: 32 }, (_, i) => {
  const angle = (i * Math.PI) / 16, length = i % 2 ? 142 : i % 4 ? 178 : 198;
  return [Math.round(Math.sin(angle) * length), Math.round(-Math.cos(angle) * length)];
}).join('L') + 'Z';

function CityMap({ layout: { cls, box: [w, h], pins, spots, d }, size }) {
  return (
    <svg
      className={`map ${cls}`} viewBox={`0 0 ${w} ${h}`} role="img"
      aria-label="Photos of the crowds in Srinagar, Pune, Odisha, Visakhapatnam and Bangalore, joined by a dotted route, and of Gurudev on a video call with IITs, IIMs and AIIMS"
    >
      <defs>
        <mask id={`show-${cls}`} maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}><path className="show" pathLength="1" d={d} /></mask>
        {cities.map((c) => <clipPath key={c.file} id={`${c.file}-${cls}`}><path d={c.cut} /></clipPath>)}
      </defs>
      <path className="dots" mask={`url(#show-${cls})`} d={d} />
      {pins.map(([x, y]) => <g key={x + '-' + y} className="pin"><circle cx={x} cy={y} r="26" /><circle cx={x} cy={y} r="17" /></g>)}
      {cities.map((c, i) => {
        const [x, y] = spots[i], k = c.size[size], [x0, , x1, y1] = c.box;
        return (
          <g key={c.file} className="city">
            <g transform={`translate(${x - ((x0 + x1) / 2) * k} ${y + 108 - y1 * k}) scale(${k})`}>
              <path transform="translate(9 8)" d={c.cut} fill={c.edge} />
              <image href={`/images/city-${c.file}.jpg`} width={c.w} height={c.h} clipPath={`url(#${c.file}-${cls})`} />
            </g>
            <text x={x} y={y + 172}>{c.name}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Route() {
  return (
    <section className="route" id="route">
      <Sky clouds={CLOUDS} />
      <h2>They pulled up.</h2>
      <div id="maps">{layouts.map((layout, i) => <CityMap key={layout.cls} layout={layout} size={i} />)}</div>
      <div className="next">
        <svg viewBox="-200 -200 400 400" aria-hidden="true">
          <path fill="#c4126f" d={STAR} />
        </svg>
        <p className="tape">Keralam, you're up next.</p>
      </div>
      <RegisterLink />
    </section>
  );
}
