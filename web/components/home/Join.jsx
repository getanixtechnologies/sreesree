import RegisterLink from '../RegisterLink';

export default function Join() {
  return (
    <section className="join" id="join">
      <div>
        <h2>Sign up.<br />Bring a bestie.</h2>
        <p>Takes just a minute.</p>
        <RegisterLink />
      </div>
      <div className="pals" aria-hidden="true">
        <img src="/images/jumping-girl.webp" alt="" width="760" height="1116" />
        <img className="you" src="/images/jumping-girl.webp" alt="" width="760" height="1116" />
        <b>Your bestie<br />here</b>
      </div>
    </section>
  );
}
