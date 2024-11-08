import { AiFillThunderbolt } from 'react-icons/ai';
import { Icon } from '@iconify/react';

interface Props {
  type: 'gpt-3.5' | 'gpt-4';
}

const GPTIcons = ({ type }: Props) => {
  return (
    <div className="h-6 w-6 rounded-full bg-[#F1F5F9] mr-4 flex items-center justify-center">
      {type === 'gpt-3.5' ? (
        <AiFillThunderbolt className="text-primary-500" />
      ) : (
        <Icon icon="ph:sparkle-fill" color="#27286D" className="m-1" />
      )}
    </div>
  );
};

export default GPTIcons;
