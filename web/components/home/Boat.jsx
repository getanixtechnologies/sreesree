export default function Boat() {
  return (
    <svg viewBox="0 0 150 62">
      <path d="M4 8Q14 40 48 42H112Q138 40 147 20Q144 56 110 58H46Q8 56 4 8Z" fill="#4a1085" />
      <path d="M10 28Q22 47 48 48H112Q130 47 141 36" fill="none" stroke="#fbbd1b" strokeWidth="4" />
      <g fill="#d3177f">
        <path d="M42 42q0-16 8-16t8 16zM66 42q0-16 8-16t8 16zM90 42q0-16 8-16t8 16z" />
      </g>
      <g fill="#8a5418">
        <circle cx="50" cy="20" r="6" />
        <circle cx="74" cy="20" r="6" />
        <circle cx="98" cy="20" r="6" />
      </g>
      <path d="M56 32L40 60M80 32L64 60M104 32L88 60" stroke="#ffe08a" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
