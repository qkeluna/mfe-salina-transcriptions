import { Label } from '@/components/ui';
import { useTheme } from '@/components/ui/theme-provider';
import { cn } from '@/lib/utils';

const EmptyInput = () => {
  const { theme } = useTheme();

  return (
    <div className="grid w-full items-center gap-2 mb-10">
      <Label htmlFor="questionOrInstructions">Questions or Instructions</Label>
      <div
        className={cn(
          'border border-stroke-card border-solid bg-input-and-foreground-main rounded-lg text-sm text-center p-5 flex flex-col gap-2',
          theme === 'light' && 'border-gray-400',
        )}
      >
        <p className="font-semibold text-textPrimary-400">
          There are currently no user inputs.
        </p>
        <p className=" text-textPrimary-400">
          As you input user responses, the related questions will be displayed
          here for your editing
        </p>
      </div>
    </div>
  );
};

export default EmptyInput;
