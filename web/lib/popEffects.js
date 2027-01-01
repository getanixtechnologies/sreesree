import { useEffect } from 'react';

const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/** Everything with the class "pop" pops in as it comes into view. */
export function usePops() {
  useEffect(() => {
    document.documentElement.classList.add('js');
    const eye = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('go');
      eye.unobserve(e.target);
    }), { threshold: 0.3 });
    document.querySelectorAll('.pop').forEach((e) => eye.observe(e));
    return () => eye.disconnect();
  }, []);
}

/** Throws confetti from the middle of an element. */
export function confetti(from, count = 60) {
  if (calm()) return;
  const r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const colors = ['#ffd22e', '#fff', '#22a3b5', '#ee6a16', '#ff8fc3'];
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('i'), a = Math.random() * 6.3, v = 140 + Math.random() * 420;
    bit.className = 'bit';
    bit.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % 5]}`;
    from.closest('.sub').append(bit);
    bit.animate([
      { transform: 'none' },
      { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v - 120}px)`, opacity: 1, offset: 0.5, easing: 'ease-in' },
      { transform: `translate(${Math.cos(a) * v * 1.2}px,${Math.sin(a) * v + 260}px) scale(.4)`, opacity: 0 },
    ], { duration: 1700 + Math.random() * 600, easing: 'ease-out' }).onfinish = () => bit.remove();
  }
}
