const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const DISTRICTS = [
  'Alappuzha', 'Ernakulam', 'Idukki', 'Kannur', 'Kasaragod', 'Kollam', 'Kottayam', 'Kozhikode', 'Malappuram',
  'Palakkad', 'Pathanamthitta', 'Thiruvananthapuram', 'Thrissur', 'Wayanad', 'Outside Kerala',
];
export const EMPTY = { name: '', age: '', gender: '', phone: '', email: '', district: '', place: '', before: '', agree: false };

const digits = (phone) => phone.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');

// What each answer must look like, and what to say if it does not.
// The server checks everything again (server/src/validate.js): change both together.
const CHECKS = {
  name: (v) => (v.trim().length > 1 ? '' : 'Please type your full name.'),
  age: (v) => (/^\d+$/.test(v.trim()) && +v >= 5 && +v <= 110 ? '' : 'Please type your age as a number.'),
  gender: (v) => (v ? '' : 'Please choose one.'),
  phone: (v) => (/^[6-9]\d{9}$/.test(digits(v)) ? '' : 'Please type a 10-digit mobile number.'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please check your email ID.'),
  district: (v) => (v ? '' : 'Please choose your district.'),
  place: (v) => (v.trim() ? '' : 'Please tell us where you study or work.'),
  before: (v) => (v ? '' : 'Please choose one.'),
  agree: (v) => (v ? '' : 'Please tick this so the organisers can contact you.'),
};

/** Returns only the answers that are wrong: { phone: 'Please type…' } */
export function findErrors(values) {
  return Object.fromEntries(Object.keys(CHECKS).map((key) => [key, CHECKS[key](values[key])]).filter(([, message]) => message));
}

/** Returns { registration } when saved, or { error, fields } to show. Never throws. */
export async function submitRegistration(values, source) {
  let res;
  try {
    res = await fetch(`${API}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...values, source }),
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    return { error: 'We could not reach the server. Your answers are still here: check your connection and try again.' };
  }
  const body = await res.json().catch(() => null);
  if (res.ok && body?.registration) return { registration: body.registration };
  return { error: body?.error || 'Something went wrong on our side. Please try again.', fields: body?.fields };
}
