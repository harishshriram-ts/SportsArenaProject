
import { useEffect, useRef, useState } from 'react';

const INTERACTIVE =
  'a, button, [role="button"], input, select, textarea, label, summary, .slot, .arena-card';

export default function CursorFollower() {
  const dot = useRef(null);
  const ring = useRef(null);
  const [enabled, setEnabled] = useState(false);

  // Enable only on devices with a mouse-like pointer and no reduced-motion preference.
  useEffect(() => {
    const finePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    );
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    const updateEnabled = () => {
      setEnabled(finePointer.matches && !reducedMotion.matches);
    };

    updateEnabled();

    finePointer.addEventListener('change', updateEnabled);
    reducedMotion.addEventListener('change', updateEnabled);

    return () => {
      finePointer.removeEventListener('change', updateEnabled);
      reducedMotion.removeEventListener('change', updateEnabled);
    };
  }, []);

  // Animate the dot and trailing ring using transforms only.
  useEffect(() => {
    if (!enabled) return undefined;

    const d = dot.current;
    const r = ring.current;

    if (!d || !r) return undefined;

    let x = -100;
    let y = -100;
    let rx = -100;
    let ry = -100;
    let frame = 0;

    const tick = () => {
      rx += (x - rx) * 0.16;
      ry += (y - ry) * 0.16;

      d.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      r.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;

      frame = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      x = e.clientX;
      y = e.clientY;

      d.classList.add('is-on');
      r.classList.add('is-on');

      r.classList.toggle(
        'is-link',
        Boolean(e.target.closest?.(INTERACTIVE))
      );
    };

    const onLeave = () => {
      d.classList.remove('is-on');
      r.classList.remove('is-on');
    };

    const onDown = () => r.classList.add('is-down');
    const onUp = () => r.classList.remove('is-down');

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);

      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true" />
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
