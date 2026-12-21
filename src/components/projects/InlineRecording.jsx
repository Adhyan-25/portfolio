import { useEffect, useRef, useState } from 'react';

// Mounted over a still image: no recording URL reaches the browser until it can be seen.
export default function InlineRecording({ recording, enabled = true, played }) {
  const target = useRef(null);
  const hasPlayed = useRef(false);
  const [show, setShow] = useState(false);
  const source = recording?.src;

  useEffect(() => {
    setShow(false);
    if (!enabled || !source || !target.current || typeof IntersectionObserver !== 'function') return undefined;
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const connection = navigator.connection;
    let inView = false;
    let startedHere = false;
    let stopped = false;
    const update = () => {
      const allowed = inView && document.visibilityState === 'visible' && motion.matches && !connection?.saveData;
      if (!allowed) {
        if (startedHere) { stopped = true; setShow(false); }
        return;
      }
      if (stopped || startedHere || hasPlayed.current || played?.has(source)) return;
      hasPlayed.current = true;
      played?.add(source);
      startedHere = true;
      setShow(true);
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.45;
      update();
    }, { threshold: 0.45 });
    observer.observe(target.current);
    motion.addEventListener?.('change', update);
    connection?.addEventListener?.('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      motion.removeEventListener?.('change', update);
      connection?.removeEventListener?.('change', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, [source, enabled, played]);

  return (
    <span className="inline-recording" ref={target} aria-hidden="true">
      {enabled && show && (
        <img src={source} alt="" width={recording.width} height={recording.height}
          decoding="async" onError={() => setShow(false)} />
      )}
    </span>
  );
}
