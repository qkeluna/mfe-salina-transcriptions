/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import { Close } from '@/assets/icons';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { Dot } from 'lucide-react';

interface Props {
  data: File;
}

const StyleFileCard = ({ data }: Props) => {
  // ZUSTAND GLOBAL STATE
  const { setStyleFileList } = useInstructBotStore();

  return (
    <div className="bg-[#F1F5F9] cursor-pointer flex justify-between gap-2 items-center b px-4 pr-4 w-full p-1 rounded-md">
      <p className="text-sm flex items-center font-medium">
        <span className="text-[#1677FF]">{data.name}</span> <Dot />{' '}
        {bytesToMB(data?.size)}mb
      </p>
      <div onClick={() => setStyleFileList([])}>
        <Close className="w-4 h-4 cursor-pointer" />
      </div>
    </div>
  );
};

export default StyleFileCard;
