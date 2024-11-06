/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import { CheckOutlined, Close, DeleteOutlined } from '@/assets/icons';
import { Input } from '@/components/ui';
import useInstructBotStore, {
  maxName,
} from '@/zustand/stores/instructBotStore';
import { useState } from 'react';

interface Props {
  data: File;
  index: number;
}

const ReferenceFile = ({ data, index }: Props) => {
  // ALL STATE
  const [fileUserName, setFileUserName] = useState('');
  const [hasFileUserName, setHasFileUserName] = useState(false);

  // ZUSTAND GLOBAL STATE
  const { removeSingleReferenceFile } = useInstructBotStore();

  return (
    <div className="px-6 py-3 border-r-0 border-l-0 border-t border-b border-slate-200 h-full flex items-center justify-between gap-4 w-full">
      <p className="text-sm flex text-[#1677FF] items-center font-medium w-1/5">
        {maxName(data.name)}
      </p>
      {/* DISPLAY THIS IF THERE'S A USERNAME */}
      {hasFileUserName && fileUserName.length > 0 ? (
        <div className="flex items-center w-full relative">
          <Input
            id="name"
            placeholder="Username"
            value={fileUserName}
            className="bg-[#F1F5F9] cursor-pointer pointer-events-none"
          />
          <div
            className="absolute right-4"
            onClick={() => {
              setFileUserName('');
              setHasFileUserName(false);
            }}
          >
            <Close className="w-4 h-4 cursor-pointer" />
          </div>
        </div>
      ) : (
        <Input
          id="name"
          placeholder="Username"
          value={fileUserName}
          onChange={(e) => setFileUserName(e.target.value)}
          className="w-full"
        />
      )}
      {/* THIS WILL SAVE THE USERNAME TO THE STATE */}
      {fileUserName.length > 0 && !hasFileUserName && (
        <span
          onClick={() => {
            setHasFileUserName(true);
          }}
        >
          <CheckOutlined
            className="cursor-pointer"
            height={30}
            width={30}
            color="#64748B"
          />
        </span>
      )}
      <span onClick={() => removeSingleReferenceFile(index)}>
        <DeleteOutlined
          className="cursor-pointer"
          height={20}
          width={20}
          color="#64748B"
        />
      </span>
    </div>
  );
};

export default ReferenceFile;
