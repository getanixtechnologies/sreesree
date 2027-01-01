// A cell that starts with one of these would run as a formula in Excel or Sheets, so it gets a leading '.
const cell = (value) => {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

/** columns: [heading, key or function][] */
export function toCsv(columns, rows) {
  const lines = [columns.map(([heading]) => heading)];
  for (const row of rows) lines.push(columns.map(([, get]) => (typeof get === 'function' ? get(row) : row[get])));
  return '\ufeff' + lines.map((line) => line.map(cell).join(',')).join('\r\n') + '\r\n'; // the mark lets Excel read Malayalam
}
