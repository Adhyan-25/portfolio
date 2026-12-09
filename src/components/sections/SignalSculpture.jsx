import { useEffect, useRef } from 'react';

const faces = ['front', 'right', 'back', 'left', 'top', 'bottom'];

export default function SignalSculpture() {
  const stageRef = useRef(null);
  const hoverRef = useRef(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const observer = typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(([entry]) => { stage.dataset.visible = String(entry.isIntersecting); })
      : null;
    if (observer) observer.observe(stage);
    else stage.dataset.visible = 'true';
    return () => observer?.disconnect();
  }, []);

  function tilt(event) {
    if (event.pointerType !== 'mouse' || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const x = (event.clientX - box.left) / box.width - .5;
    const y = (event.clientY - box.top) / box.height - .5;
    hoverRef.current?.style.setProperty('--tilt-x', y * -26 + 'deg');
    hoverRef.current?.style.setProperty('--tilt-y', x * 32 + 'deg');
  }

  function reset() {
    hoverRef.current?.style.removeProperty('--tilt-x');
    hoverRef.current?.style.removeProperty('--tilt-y');
  }

  return (
    <div className="signal-stage" ref={stageRef} data-visible="false"
      onPointerMove={tilt} onPointerLeave={reset} aria-hidden="true">
      <div className="signal-stage__floor" />
      <div className="signal-stage__parallax">
        <div className="signal-stage__perspective">
          <div className="signal-stage__tilt" ref={hoverRef}>
            <div className="signal-sculpture">
              <div className="signal-ring signal-ring--one"><i /></div>
              <div className="signal-ring signal-ring--two"><i /></div>
              <div className="signal-ring signal-ring--three"><i /></div>
              <div className="signal-cube">
                {faces.map(face => (
                  <div className={'signal-cube__face signal-cube__face--' + face} key={face}>
                    {face === 'front' ? 'AN' : ''}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <span className="signal-stage__label">01 / SIGNAL STUDY</span>
      <span className="signal-stage__axis">X · Y · Z</span>
    </div>
  );
}
