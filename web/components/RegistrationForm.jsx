'use client';
import { useEffect, useRef, useState } from 'react';
import { DISTRICTS, EMPTY, findErrors, submitRegistration } from '@/lib/registration';
import BackLink from './BackLink';
import FloatingRegister from './FloatingRegister';
import { Arrow } from './RegisterLink';

const WORDS = {
  online: { title: 'Registration form', another: 'Register another person' },
  spot: { title: 'Spot registration', another: 'Register the next person' },
};

/** source: "online" for the public form, "spot" for the desk at the venue. */
export default function RegistrationForm({ source }) {
  const words = WORDS[source];
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [tried, setTried] = useState(false); // stay quiet until the first try, then correct as they type
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState('');
  const [saved, setSaved] = useState(null);
  const form = useRef(null), done = useRef(null), busy = useRef(false), again = useRef(false);

  useEffect(() => {
    if (saved) done.current.focus();
    else if (again.current) form.current.elements.name.focus();
    if (saved || again.current) scrollTo(0, 0);
  }, [saved]);

  const change = (e) => {
    const { name, type, checked, value } = e.target;
    const next = { ...values, [name]: type === 'checkbox' ? checked : value };
    setValues(next);
    setProblem('');
    if (tried) setErrors(findErrors(next));
  };

  const showErrors = (found) => {
    setErrors(found);
    const first = Object.keys(EMPTY).find((key) => found[key]);
    const field = first && form.current.elements[first];
    (field instanceof RadioNodeList ? field[0] : field)?.focus();
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy.current) return; // a double tap sends once
    setTried(true);
    setProblem('');
    const found = findErrors(values);
    if (Object.keys(found).length) return showErrors(found);

    busy.current = true;
    setSending(true);
    const result = await submitRegistration(values, source);
    busy.current = false;
    setSending(false);
    if (result.registration) return setSaved(result.registration);
    setProblem(result.error);
    if (result.fields) showErrors(result.fields);
  };

  const startAgain = () => {
    again.current = true;
    setValues(EMPTY);
    setErrors({});
    setTried(false);
    setSaved(null);
  };

  const field = (name) => ({
    id: name, name, value: values[name], onChange: change,
    'aria-invalid': !!errors[name], 'aria-describedby': errors[name] ? `${name}-err` : undefined,
  });
  const error = (name) => <p className="err" id={`${name}-err`}>{errors[name]}</p>;
  const choice = (name, legend, options, wide) => (
    <fieldset className={[wide && 'wide', errors[name] && 'bad'].filter(Boolean).join(' ') || undefined}>
      <legend>{legend}</legend>
      <div className="pair">
        {options.map((option) => (
          <label key={option}>
            <input
              type="radio" name={name} value={option} checked={values[name] === option} onChange={change}
              aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${name}-err` : undefined}
            />
            {option}
          </label>
        ))}
      </div>
      {error(name)}
    </fieldset>
  );

  return (
    <div className="regpage">
      <main>
        <BackLink />
        <h1>{words.title}</h1>
        <p className="when">Vibes 2.0, 15 February 2027, 10 AM to 1 PM<br />Rajiv Gandhi Indoor Stadium, Kochi</p>

        {saved ? (
          <div className="card done" ref={done} tabIndex={-1}>
            <h2>You're registered, {saved.name.split(' ')[0]}!</h2>
            <p>Your registration code</p>
            <p className="code">{saved.code}</p>
            <p>Take a screenshot. The organisers can find your registration with this code.</p>
            <button className="btn" type="button" onClick={startAgain}>{words.another}</button>
            <BackLink>Back to Vibes 2.0</BackLink>
          </div>
        ) : (
          <form className="card" id="form" ref={form} onSubmit={submit} noValidate>
            <div className="part">
              <h2>Who's coming?</h2>
              <div className="grid">
                <div className="wide"><label className="q" htmlFor="name">Full name</label><input {...field('name')} autoComplete="name" maxLength={80} />{error('name')}</div>
                <div><label className="q" htmlFor="age">Age</label><input {...field('age')} inputMode="numeric" maxLength={3} />{error('age')}</div>
                {choice('gender', 'Gender', ['Male', 'Female'])}
              </div>
            </div>
            <div className="part">
              <h2>How do we reach you?</h2>
              <div className="grid">
                <div><label className="q" htmlFor="phone">WhatsApp number</label><input {...field('phone')} type="tel" autoComplete="tel-national" placeholder="10-digit number" maxLength={17} />{error('phone')}</div>
                <div><label className="q" htmlFor="email">Email ID</label><input {...field('email')} type="email" autoComplete="email" maxLength={120} />{error('email')}</div>
                <div>
                  <label className="q" htmlFor="district">District</label>
                  <select {...field('district')}>
                    <option value="">Choose your district</option>
                    {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
                  </select>
                  {error('district')}
                </div>
              </div>
            </div>
            <div className="part">
              <h2>Almost there!</h2>
              <div className="grid">
                <div className="wide"><label className="q" htmlFor="place">Institution, college, organisation or firm</label><input {...field('place')} autoComplete="organization" maxLength={120} />{error('place')}</div>
                {choice('before', 'Have you done any Art of Living programs?', ['Yes', 'Not yet'], true)}
              </div>
              <div>
                <label className="ok">
                  <input type="checkbox" id="agree" name="agree" checked={values.agree} onChange={change} aria-invalid={!!errors.agree} aria-describedby={errors.agree ? 'agree-err' : undefined} />
                  <span>The organisers can use these details to contact me about Vibes 2.0.</span>
                </label>
                {error('agree')}
              </div>
              <p className="problem" role="alert">{problem}</p>
              <button className="btn reg send" disabled={sending}>{sending ? 'Sending…' : <>Register now!<Arrow /></>}</button>
            </div>
          </form>
        )}
        {!saved && <BackLink />}
      </main>
      {!saved && <FloatingRegister form="form" disabled={sending} />}
    </div>
  );
}
