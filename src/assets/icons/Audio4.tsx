import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

type Props = {
  className: string;
  strokeColors?: string[];
  isAnimating?: boolean;
};

const Audio4 = ({
  className,
  strokeColors = ['#FFF', '#FFF', '#FFF', '#FFF'],
  isAnimating = false,
}: Props) => {
  const barVariants = {
    animate: (i: number) => ({
      scaleY: [0.6, 1, 0.6],
      transition: {
        duration: 0.6,
        delay: i * 0.1,
        repeat: Infinity,
        ease: 'easeInOut',
      },
    }),
    idle: {
      scaleY: 1,
      transition: {
        duration: 0.2,
      },
    },
  };

  return (
    <svg
      className={cn('aspect-square w-[2rem]', className)}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <motion.path
        d="M2 2V14"
        stroke={strokeColors[0]}
        strokeWidth="2"
        strokeLinecap="round"
        custom={0}
        variants={barVariants}
        animate={isAnimating ? 'animate' : 'idle'}
        origin="center"
        style={{ transformOrigin: 'center' }}
      />
      <motion.path
        d="M6 4.7998C6 6.82407 6 9.17563 6 11.1999"
        stroke={strokeColors[1]}
        strokeWidth="2"
        strokeLinecap="round"
        custom={1}
        variants={barVariants}
        animate={isAnimating ? 'animate' : 'idle'}
        origin="center"
        style={{ transformOrigin: 'center' }}
      />
      <motion.path
        d="M10 2V14"
        stroke={strokeColors[2]}
        strokeWidth="2"
        strokeLinecap="round"
        custom={2}
        variants={barVariants}
        animate={isAnimating ? 'animate' : 'idle'}
        origin="center"
        style={{ transformOrigin: 'center' }}
      />
      <motion.path
        d="M14 4.47949C14 6.67845 14 9.32062 14 11.5196"
        stroke={strokeColors[3]}
        strokeWidth="2"
        strokeLinecap="round"
        custom={3}
        variants={barVariants}
        animate={isAnimating ? 'animate' : 'idle'}
        origin="center"
        style={{ transformOrigin: 'center' }}
      />
    </svg>
  );
};

export default Audio4;
