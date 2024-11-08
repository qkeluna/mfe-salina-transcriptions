/* eslint-disable @typescript-eslint/no-use-before-define */
import { Button } from '@/components/ui';
import { markDownElements } from '@/hooks/useMarkDown';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { DateTime } from 'luxon';
import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
// import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { useTheme } from '@/components/ui/theme-provider';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import VideoTagButton from './VideoTagButton';
// import TagsList from './TagsList';

type Props = {
  description?: string;
  createdDate?: string;

  fileName?: string;
};

const TranscriptDescription = ({
  description,
  createdDate,
  fileName,
}: Props) => {
  const { videoDetails } = transcribeStore(['videoDetails']);
  const parentRef = useRef<HTMLDivElement | null>(null);
  const descriptionRef = useRef<HTMLDivElement | null>(null);
  const { theme } = useTheme();

  const now = new Date();

  const year1 = now.getFullYear();
  const month1 = String(now.getMonth() + 1).padStart(2, '0');
  const day1 = String(now.getDate()).padStart(2, '0');

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  const newformattedDate = `${year1}-${month1}-${day1} ${hours}:${minutes}:${seconds}`;

  // const { showTimeline } = useTimelineStore();
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [lines, setLines] = useState(1);
  const dateTimeString =
    createdDate! || (videoDetails?.date_created as string) || newformattedDate;
  const [datePart] = dateTimeString.split(' ');
  const [year, month, day] = datePart.split('-');

  const dateTime = DateTime.fromObject({
    year: Number(year),
    month: Number(month),
    day: Number(day),
  });

  const formattedDate = dateTime.toLocaleString(DateTime.DATE_MED);

  const viewDescription = () => {
    setModalConfig({
      modalOpen: true,
      modalChildren: (
        <div className="flex gap-4 flex-col max-h-full bg-red-500/0 overflow-hidden">
          <div className="break-words w-[95%]">
            <p className="line-clamp-5 font-semibold text-xl">{fileName}</p>
          </div>
          <div className="bg-blue-100/0 max-h-[30rem] scrollbar">
            <p className="flex items-center gap-3 font-bold text-[.9rem]">
              Uploaded {formattedDate}
            </p>
            <div className="bg-red-500/0">
              <ReactMarkdown
                className=""
                children={description}
                remarkPlugins={[remarkGfm]}
                components={markDownElements({
                  customP:
                    'line whitespace-wrap mb-6 break-words text-[1rem] leading-[1.5rem]',
                  customA:
                    'mb-6 text-[.9rem] leading-[1.5rem] underline break-words',
                  customH1:
                    'mb-7 mt-10 leading-[1.5rem] text-[1.5rem] font-bold',
                  customH2:
                    'mb-5 mt-10 leading-[1.5rem] text-[1.3rem] font-semibold',
                  customH3:
                    'mb-2 mt-10 leading-[1.5rem] text-[1.2rem] font-semibold',
                  customPre: 'auto w-max-[5rem]',
                })}
              />
            </div>
          </div>
        </div>
      ),
      modalClass: 'w-[min(90%,45rem)] h-fit pt-4 px-6 pb-8 overflow-hidden', // h-[min(70%,45rem)]
      // onClose: () => {
      //   walkthroughDone();
      // },
    });
  };

  useEffect(() => {
    const observeDivHeight = () => {
      if (parentRef.current && descriptionRef.current) {
        const descriptionContainerScrollHeight =
          descriptionRef.current.scrollHeight;
        // const descriptionContainerClientHeight =
        //   descriptionRef.current.clientHeight;
        const height = parentRef.current.clientHeight;
        // setDivHeight(height);
        // console.log({
        //   height: height - 30,
        //   descriptionContainerClientHeight,
        // });
        setHasOverflow(height - 50 < descriptionContainerScrollHeight);

        const a = parentRef.current;
        // const a = document.getElementById('description');
        if (a) {
          const domHeight = +a.offsetHeight;
          // const linesHeight = +Number(a.style.lineHeight.replace('px', ''));
          const totalLines = domHeight / 32;
          // console.log({ totalLines: Math.floor(totalLines) - 1 });
          // console.log({ domHeight, totalLines });
          setLines(Math.floor(totalLines) - 2);
        }

        // if (container) {
        //   // console.log(container);
        //   console.log('asd');
        //   // setHasOverflow(container.scrollHeight > container.clientHeight);
        //   console.log(container.scrollHeight);
        // }
      }
    };

    observeDivHeight(); // Initial height check

    const observer = new ResizeObserver(observeDivHeight);
    if (parentRef.current) {
      observer.observe(parentRef.current);
    }

    return () => {
      if (parentRef.current) {
        observer.unobserve(parentRef.current);
      }
    };
  }, [description]);

  return (
    <div
      // style={{ lineHeight: '30px' }}
      ref={parentRef}
      className={cn(
        'bg-card-main relative rounded-md h-[100%] pt-2 overflow-hidden mt-1.5 text-text-paragraph',
        theme === 'light' && 'bg-background-500',
        // showTimeline && 'h-[45%]',
        // hasOverflow && 'pb-7',
      )}
    >
      {/* srollbar */}
      <div className="h-full bg-red-500/0 px-3 relative ">
        <div className="bg-red-500/0 flex items-center justify-between mb-3">
          <p className="flex items-center gap-3 font-bold text-[.9rem]">
            Uploaded {formattedDate}
          </p>
          <div className="flex items-center">
            <VideoTagButton />
            <Button
              id="view-description-button-transcript"
              onClick={viewDescription}
              variant="link"
              className="hidden"
            >
              View Description
            </Button>
          </div>
        </div>

        <div className="h-min bg-red-500/0 ">
          {/* // max 30 rem  */}
          {!description && (
            <p className="text-center">No Description Available</p>
          )}
          {description && (
            <div
              className="bg-red-500/0 h-full"
              ref={descriptionRef}
              id="description"
              style={{
                ...(hasOverflow && {
                  overflow: 'hidden',
                  display: '-webkit-box',
                  WebkitBoxOrient: 'vertical',
                  WebkitLineClamp: lines || 1,
                }),
              }}
            >
              <ReactMarkdown
                className=""
                children={description}
                remarkPlugins={[remarkGfm]}
                components={markDownElements({
                  // customP:
                  //   'line whitespace-wrap mb-6 break-words text-[1rem] leading-[1.5rem]',
                  customA:
                    'mb-6 text-[.9rem] leading-[1.5rem] underline break-words',
                  // customH1: 'mb-7 mt-10 leading-[1.5rem] text-[1.5rem] font-bold',
                  // customH2:
                  //   'mb-5 mt-10 leading-[1.5rem] text-[1.3rem] font-semibold',
                  // customH3:
                  //   'mb-2 mt-10 leading-[1.5rem] text-[1.2rem] font-semibold',
                  // customPre: 'auto w-max-[5rem]',
                })}
              />
            </div>
          )}
          {hasOverflow && (
            <div className="bg-blue-500/0 mt-auto flex justify-end relative">
              <Button
                id="see-more-button-transcript"
                onClick={viewDescription}
                variant="link"
                className="text-text-paragraph"
              >
                See More
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TranscriptDescription;
