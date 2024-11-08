import { useRef, useEffect } from 'react';

const IntoView = ({ length }: { length: number }) => {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!container.current || !length) return;

    container.current.scrollIntoView({ behavior: 'smooth' });
  }, [length]);

  return <div ref={container} className="invisible" />;
};

export default IntoView;
