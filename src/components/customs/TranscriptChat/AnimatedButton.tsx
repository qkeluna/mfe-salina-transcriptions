// import { ellipseText } from '@/lib/helpers/ellipseText';
import { Button } from '@/components/ui';
import { useTheme } from '@/components/ui/theme-provider';
import { cn } from '@/lib/utils';
import { Icon } from '@iconify/react';
import { useLocation } from 'react-router-dom';

interface Props {
  item: string;
  id: string;
  onClick: () => void;
}
const AnimatedButton = ({ item, onClick, id }: Props) => {
  const { pathname } = useLocation();
  const makewithsalinaroute = pathname.includes('makewithsalina');
  const isInSentenceRoute = pathname.includes('/sentence');
  const { theme } = useTheme();

  return (
    <Button
      id={`${id}`}
      variant="outline"
      className={cn(
        'h-fit w-[min(36rem,100%)] whitespace-normal rounded-md border border-stroke-card bg-background-main px-4 py-2 text-left text-xs font-medium hover:bg-hover-main',
        (makewithsalinaroute || isInSentenceRoute) && 'w-full',
      )}
      onClick={onClick}
    >
      <div
        className={cn(
          'group flex w-full items-center justify-between gap-4 font-normal text-text-paragraph',
          theme === 'light' && 'text-[#333333] hover:text-text-paragraph',
        )}
      >
        {item}

        <Icon
          icon="fluent:send-24-filled"
          className="h-4 w-4 flex-shrink-0 text-stroke-card group-hover:text-icon-main"
        />
      </div>
    </Button>
  );
};

export default AnimatedButton;
