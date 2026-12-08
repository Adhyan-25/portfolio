import { useEffect, useRef, useState } from 'react';

export default function ScrollReveal({ as: Tag = 'div', className = '', children, ...props }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [direction, setDirection] = useState('down');
  const lastY = useRef(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      setVisible(true);
      return undefined;
    }

    lastY.current = window.scrollY;
    const observer = new IntersectionObserver(([entry]) => {
      const nextY = window.scrollY;
      setDirection(nextY < lastY.current ? 'up' : 'down');
      lastY.current = nextY;
      setVisible(entry.isIntersecting);
    }, { threshold: 0.08, rootMargin: '-5% 0px -8% 0px' });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} {...props} data-direction={direction} className={`scroll-reveal${visible ? ' is-visible' : ''}${className ? ` ${className}` : ''}`}>
      {children}
    </Tag>
  );
}
