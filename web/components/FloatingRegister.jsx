'use client';
import { useEffect, useRef } from 'react';
import { Arrow } from './RegisterLink';

/**
 * The button that follows the reader. It rests while another "Register now!" is on screen,
 * then glides down from it to its own place. With `form`, it submits that form instead of linking.
 */
export default function FloatingRegister({ form, disabled }) {
  const ref = useRef(null);

  useEffect(() => {
    const ended = new AbortController();
    const button = ref.current;
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let from = null;
    const look = () => {
      if (ended.signal.aborted) return;
      const visible = [...document.querySelectorAll('.reg:not(.reg-float)')].find((e) => {
        const b = e.getBoundingClientRect();
        return b.width && b.top >= 0 && b.bottom <= innerHeight + 24;
      });
      button.classList.toggle('away', !!visible);
      if (!visible && from?.isConnected && !calm) {
        const b = from.getBoundingClientRect();
        if (b.width) {
          const x = b.left + b.width / 2 - button.offsetLeft - button.offsetWidth / 2;
          const y = Math.max(-80, Math.min(innerHeight, b.top)) - button.offsetTop;
          button.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.3,0,.2,1)' });
        }
      }
      from = visible || null;
    };
    for (const type of ['scroll', 'resize', 'load']) addEventListener(type, look, { passive: true, signal: ended.signal });
    document.fonts.ready.then(look);
    look();
    return () => ended.abort();
  }, []);

  return form
    ? <button ref={ref} className="btn reg reg-float" form={form} disabled={disabled}>Register now!<Arrow /></button>
    : <a ref={ref} className="btn reg reg-float" href="/register">Register now!<Arrow /></a>;
}
