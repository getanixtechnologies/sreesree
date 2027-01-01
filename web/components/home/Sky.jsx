/** Drifting clouds. Each one: left, top, size, blur, seconds to drift across, opacity. */
export default function Sky({ clouds }) {
  return (
    <div className="sky">
      {clouds.map(([l, t, s, b, d, o], i) => (
        <i key={i} style={{ '--l': `${l}%`, '--t': `${t}%`, '--s': `${s}vw`, '--b': `${b}px`, '--d': `${d}s`, '--o': o }} />
      ))}
    </div>
  );
}
