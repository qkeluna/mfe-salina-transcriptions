import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { Switch } from '@/components/ui/switch';

const WordMatchButton = () => {
  return (
    <div className="flex items-center gap-2">
      <Button
        className="hover:bg-transparent hover:text-text-paragraph"
        size="icon"
        variant="ghost"
        icon={<Icon.Reload className="w-4" />}
      />

      <Switch />
      <p>Match Word Count</p>
    </div>
  );
};

export default WordMatchButton;
