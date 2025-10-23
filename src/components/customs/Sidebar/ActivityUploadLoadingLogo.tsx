import transcriptDarkGif from '@/assets/gif/transcript_dark.gif';
import transcriptLightGif from '@/assets/gif/transcript_light.gif';
import fileGif from '@/assets/gif/file.gif';
import { useTheme } from '@/components/ui/theme-provider';

export const ActivityFileCardLoadingLogo = ({
  isFileCard = false,
}: {
  isFileCard?: boolean;
}) => {
  const { theme } = useTheme();
  const isDarkMode =
    theme === 'dark' ||
    (theme === 'system' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  if (isFileCard) {
    return (
      <div className="size-[50px] overflow-hidden rounded-md">
        <div className="h-full w-full overflow-hidden">
          <img src={fileGif} alt="Salina" className="size-full scale-[1.3]" />
        </div>
      </div>
    );
  }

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
