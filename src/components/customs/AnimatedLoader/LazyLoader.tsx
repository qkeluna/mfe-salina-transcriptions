import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

type Props = {
  parentClassName?: string;
};

const LazyLoader = ({ parentClassName }: Props) => {
  return (
    <div
      className={cn(
        'w-full bg-background-main rounded-[7px] flex flex-col',
        parentClassName,
      )}
    >
      <div className="w-full flex flex-row p-[10px] gap-[0px]">
        <div className="flex flex-1 flex-col items-start gap-[5px]">
          <div className="w-full flex flex-1 items-center justify-between" />
          <motion.div
            animate={{
              height: '55px',
            }}
            transition={{
              delay: 2,
            }}
            className="text-[12px] text-left font-inter overflow-y-hidden break-all hyphens-auto w-full flex flex-col gap-[10px]"
          >
            <motion.div
              initial={{ width: '40%' }}
              animate={{ width: '100%' }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                repeatType: 'reverse',
              }}
              className="gradient h-[5px] rounded-[7px]"
            />
            <motion.div
              initial={{ width: '100%' }}
              animate={{ width: '50%' }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                repeatType: 'reverse',
              }}
              className="gradient h-[5px] rounded-[7px]"
            />
            <motion.div
              initial={{ width: '70%' }}
              animate={{ width: '20%' }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                repeatType: 'reverse',
              }}
              className="gradient h-[5px] rounded-[7px]"
            />
            <motion.div
              initial={{ width: '30%' }}
              animate={{ width: '100%' }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                repeatType: 'reverse',
              }}
              className="gradient h-[5px] rounded-[7px]"
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default LazyLoader;
