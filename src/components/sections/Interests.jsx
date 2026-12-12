import { useEffect, useRef, useState } from 'react';
import { BookOpen, Dumbbell, Footprints, Headphones, LibraryBig } from 'lucide-react';
import { interests } from '../../data/interests.js';
import InterestPixelMorph, { interestMorphMedia } from './InterestPixelMorph.jsx';

const interestIcons = {
  running: Footprints,
  'working-out': Dumbbell,
  philosophy: BookOpen,
  'classic-literature': LibraryBig,
  music: Headphones,
};

const previewDelay = 120;

export default function Interests() {
  const [openId, setOpenId] = useState(interests.find((item) => item.details?.length)?.id ?? null);
  const [previewId, setPreviewId] = useState(null);
  const [scrollId, setScrollId] = useState(null);
  const [manual, setManual] = useState(false);
  const previewTimer = useRef(null);
  const panel = useRef(null);
  const morphTrigger = useRef(null);
  const deferredReset = useRef(false);
  const selectedId = manual ? openId : scrollId ?? openId;
  const visibleId = previewId ?? selectedId;
  const open = interests.find((item) => item.id === visibleId);

  function cancelPreviewTimer() {
    window.clearTimeout(previewTimer.current);
    previewTimer.current = null;
  }

  function previewInterest(event, id) {
    if (event.pointerType !== 'mouse' || panel.current?.contains(document.activeElement)) return;
    cancelPreviewTimer();
    previewTimer.current = window.setTimeout(() => setPreviewId(id), previewDelay);
  }

  function clearPreview() {
    cancelPreviewTimer();
    setPreviewId(null);
  }

  useEffect(() => cancelPreviewTimer, []);

  useEffect(() => {
    const section = morphTrigger.current?.closest('#about');
    if (!manual || !section || !window.matchMedia(interestMorphMedia).matches || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        deferredReset.current = false;
        return;
      }
      if (panel.current?.contains(document.activeElement)) deferredReset.current = true;
      else setManual(false);
    });
    observer.observe(section);
    return () => {
      deferredReset.current = false;
      observer.disconnect();
    };
  }, [manual]);


  return (
    <div ref={morphTrigger} className="about__interests"
      onPointerLeave={(event) => {
        if (event.pointerType !== 'mouse') return;
        cancelPreviewTimer();
        if (!panel.current?.contains(document.activeElement)) setPreviewId(null);
      }}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget)) return;
        if (!event.currentTarget.matches(':hover')) clearPreview();
        if (deferredReset.current) setManual(false);
      }}>
      <InterestPixelMorph trigger={morphTrigger} interest={open} auto={!manual && !previewId} onScrollInterest={setScrollId} />
      <h3 id="about-interests-title" className="subhead">Interests</h3>
      <ul className="tags" aria-labelledby="about-interests-title">
        {interests.map((item) => {
          const Icon = interestIcons[item.id];
          const label = <>{Icon && <Icon size={14} strokeWidth={1.8} aria-hidden="true" />}{item.name}</>;
          if (!item.details?.length) {
            return (
              <li key={item.id} className="tag interest-chip">
                {label}
              </li>
            );
          }
          return (
            <li key={item.id}>
              <button
                type="button"
                className="tag tag--button interest-chip"
                aria-expanded={visibleId === item.id}
                aria-controls="interest-panel"
                onPointerEnter={(event) => previewInterest(event, item.id)}
                onPointerLeave={cancelPreviewTimer}
                onPointerCancel={cancelPreviewTimer}
                onClick={() => {
                  clearPreview();
                  setManual(true);
                  setOpenId(selectedId === item.id ? null : item.id);
                }}
              >
                {label}
              </button>
            </li>
          );
        })}
      </ul>

      <div ref={panel} id="interest-panel" className="interest-panel" role="region" aria-label={open ? `${open.name} details` : undefined} hidden={!open}>
        {interests.filter((item) => item.details?.length).map((item) => (
          <div key={item.id} className="about-interest-face" data-about-interest={item.id}
            data-current={open?.id === item.id || undefined} inert={open?.id !== item.id ? '' : undefined}>
            <dl>
              {item.details.map((d) => (
                <div key={d.label}>
                  <dt>{d.label}</dt>
                  <dd>
                    {d.href ? (
                      <a href={d.href} target="_blank" rel="noopener noreferrer">
                        {d.value}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : (
                      d.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
