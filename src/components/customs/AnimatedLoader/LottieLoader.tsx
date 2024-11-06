import { useEffect, useRef } from 'react';
import lottie from 'lottie-web';

type Props = {
  animationData: any;
  options: any;
  className?: string;
};

const LottieLoader = ({ animationData, options = {}, className }: Props) => {
  const containerRef = useRef(null);

  useEffect(() => {
    lottie.loadAnimation({
      container: containerRef.current,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      animationData,
      ...options,
    });

    return () => {
      lottie.destroy();
    };
  }, [animationData, options]);

  return <div ref={containerRef} className={className} />;
};

export default LottieLoader;
