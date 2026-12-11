import { useEffect, useRef, useState } from 'react';
import { BookOpen, Dumbbell, Footprints, Headphones, LibraryBig } from 'lucide-react';
import { interests } from '../../data/interests.js';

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
  const previewTimer = useRef(null);
  const panel = useRef(null);
  const visibleId = previewId ?? openId;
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

  return (
    <div className="about__interests"
      onPointerLeave={(event) => {
        if (event.pointerType !== 'mouse') return;
        cancelPreviewTimer();
        if (!panel.current?.contains(document.activeElement)) setPreviewId(null);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget) && !event.currentTarget.matches(':hover')) clearPreview();
      }}>
      <h3 className="subhead">Interests</h3>
      <ul className="tags">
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
                  setOpenId((selected) => selected === item.id ? null : item.id);
                }}
              >
                {label}
              </button>
            </li>
          );
        })}
      </ul>

      <div ref={panel} id="interest-panel" className="interest-panel" role="region" aria-label={open ? `${open.name} details` : undefined} hidden={!open}>
        {open && (
          <dl>
            {open.details.map((d) => (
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
        )}
      </div>
    </div>
  );
}
