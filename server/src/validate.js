// The server's own checks. The form makes the same ones, but only these can be trusted.
export const STATUSES = ['pending', 'confirmed', 'checked_in', 'cancelled'];
export const SOURCES = ['online', 'spot'];
export const GENDERS = ['Male', 'Female'];

/** Trims, drops control characters and collapses runs of spaces. Anything but text becomes ''. */
export const clean = (value) =>
  typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim() : '';

/** "+91 98470 12345" and "09847012345" both become "9847012345". */
export const normalisePhone = (value) => clean(value).replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');

export function validateRegistration(body) {
  const input = body && typeof body === 'object' ? body : {};
  const age = clean(String(input.age ?? ''));
  const data = {
    name: clean(input.name),
    age: /^\d{1,3}$/.test(age) ? Number(age) : NaN,
    gender: input.gender,
    phone: normalisePhone(input.phone),
    email: clean(input.email).toLowerCase(),
    district: clean(input.district),
    place: clean(input.place),
    before: input.before,
    source: input.source ?? 'online',
  };

  const errors = {};
  if (data.name.length < 2) errors.name = 'Please type your full name.';
  else if (data.name.length > 80) errors.name = 'Please keep the name under 80 letters.';
  if (!(data.age >= 5 && data.age <= 110)) errors.age = 'Please type your age as a number.';
  if (!GENDERS.includes(data.gender)) errors.gender = 'Please choose one.';
  if (!/^[6-9]\d{9}$/.test(data.phone)) errors.phone = 'Please type a 10-digit mobile number.';
  if (data.email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) errors.email = 'Please check your email ID.';
  if (!data.district) errors.district = 'Please choose your district.';
  if (!data.place) errors.place = 'Please tell us where you study or work.';
  else if (data.place.length > 120) errors.place = 'Please keep this under 120 letters.';
  if (data.before !== 'Yes' && data.before !== 'Not yet') errors.before = 'Please choose one.';
  if (input.agree !== true) errors.agree = 'Please tick this so the organisers can contact you.';
  if (!SOURCES.includes(data.source)) errors.source = 'Unknown registration type.';

  return { data, errors, ok: Object.keys(errors).length === 0 };
}
