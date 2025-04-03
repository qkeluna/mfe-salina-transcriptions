import { Moon, Sun } from 'lucide-react';

import Button from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTheme } from '@/components/ui/theme-provider';
import { cn } from '@/lib/utils';
import { HoverCard, HoverCardContent, HoverCardTrigger } from './hover-card';

export const ModeToggle = ({ disableClick }: { disableClick?: boolean }) => {
  const { setTheme } = useTheme();
  const currentTheme = localStorage.getItem('vite-ui-theme');

  return (
    <HoverCard openDelay={1} closeDelay={1}>
      <HoverCardTrigger className="flex items-center">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                'relative border-none focus-visible:outline-none focus-visible:ring-0 hover:bg-hover-icon',
                disableClick && 'pointer-events-none',
              )}
            >
              <span className="relative flex items-center justify-center">
                <Sun className="absolute h-[1.2rem] w-[1.2rem] transition-transform duration-300 text-text-paragraph dark:rotate-90 dark:scale-0" />
                <Moon className="absolute h-[1.2rem] w-[1.2rem] transition-transform duration-300 text-text-paragraph scale-0 dark:rotate-0 dark:scale-100" />
              </span>
              <span className="sr-only">Toggle theme</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              className={cn(
                'cursor-pointer hover:bg-hover-card',
                currentTheme === 'light' && 'bg-home-card',
              )}
              onClick={() => setTheme('light')}
            >
              Light
            </DropdownMenuItem>
            <DropdownMenuItem
              className={cn(
                'cursor-pointer hover:bg-hover-card',
                currentTheme === 'dark' && 'bg-home-card',
              )}
              onClick={() => setTheme('dark')}
            >
              Dark
            </DropdownMenuItem>
            <DropdownMenuItem
              className={cn(
                'cursor-pointer hover:bg-hover-card',
                currentTheme === 'system' && 'bg-home-card',
              )}
              onClick={() => setTheme('system')}
            >
              System
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </HoverCardTrigger>
      <HoverCardContent className="w-fit">Appearance</HoverCardContent>
    </HoverCard>
  );
};
