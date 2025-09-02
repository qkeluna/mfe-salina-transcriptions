import transcriptLightGif from '@/assets/gif/transcript_light.gif';
import transcriptDarkGif from '@/assets/gif/transcript_dark.gif';
import { useTheme } from '@/components/ui/theme-provider';

export const ActivityFileCardLoadingLogo = () => {
  const { theme } = useTheme();
  const isDarkMode =
    theme === 'dark' ||
    (theme === 'system' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  return (
    <div className="mb-1 h-[4rem] rounded-md bg-home-card">
      <div className="mb-2 mt-1 flex h-[3.4rem] w-[3.8rem] items-center justify-center overflow-hidden rounded-md">
        <div className="flex h-full w-full items-center justify-center overflow-hidden">
          <img
            src={isDarkMode ? transcriptDarkGif : transcriptLightGif}
            alt="Processing..."
            className="h-[1.8rem] w-[2.5rem] scale-[] object-cover"
          />
        </div>
      </div>
    </div>
  );
};
