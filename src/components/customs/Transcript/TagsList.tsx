import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useMemo } from 'react';
import SubHeading from '../Typography/SubHeading';

/**
 * Render a list of tags from video details, displaying a maximum of three tags.
 */
const TagsList = () => {
  const { videoDetails } = transcribeStore(['videoDetails']);

  const tagsMaxDisplay = useMemo(() => {
    return videoDetails?.tags?.filter((_item: any, index: any) => index < 3);
  }, [videoDetails]);

  return (
    <div className="flex gap-2">
      {tagsMaxDisplay?.map((item: string) => {
        return (
          <SubHeading
            level={6}
            key={item}
            className="bg-[#272869] cursor-pointer whitespace-nowrap w-fit text-white text-sm rounded-full px-3 py-1 select-none"
          >
            <p title={item} className="truncate">
              {item}
            </p>
          </SubHeading>
        );
      })}
    </div>
  );
};

export default TagsList;
