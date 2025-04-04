/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable react/no-array-index-key */
import { cn } from '@/lib/utils';
import { ChapterItemType } from '@/zustand/stores/chapterStore';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import Icon from '@/assets/icons/Icon';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import useMoveTime from '@/hooks/useMoveTime';
import TimeStamps from '../CloseCaption/TimeStamps';
import CustomCode from '../CustomElements/CustomCode';

type SingleChapterProps = {
  processId: string;
  chapterNumber: number;
  title: string;
  summary: string[];
  timestamp_start: string;
  timestamp_end: string;
  nextTimeStart: string;
  previousTimeEnd: string;
  active: ChapterItemType | null;
};

/**
 * Render a single chapter with its title, summary, and timestamps.
 * Handles the time jump functionality when the chapter is clicked.
 *
 * @param {string} processId - The ID of the process associated with the chapter.
 * @param {number} chapterNumber - The number of the chapter.
 * @param {string} title - The title of the chapter.
 * @param {string[]} summary - The summary of the chapter.
 * @param {string} timestamp_start - The start timestamp of the chapter.
 * @param {string} timestamp_end - The end timestamp of the chapter.
 * @param {string} nextTimeStart - The start timestamp of the next chapter.
 * @param {string} previousTimeEnd - The end timestamp of the previous chapter.
 * @param {ChapterItemType | null} active - The currently active chapter item.
 */
const SingleChapter = ({
  processId,
  title,
  summary,
  timestamp_start,
  timestamp_end,
  nextTimeStart,
  previousTimeEnd,
  chapterNumber,
  active,
}: SingleChapterProps) => {
  const { jumpTime } = useMoveTime();

  const strokeColors = ['#F5756A', '#FC2E1B', '#F12917', '#DF4F44'];

  const handleJumpTime = () => {
    jumpTime({ time: timestampToSeconds(timestamp_start), playVideo: true });
  };

  return (
    <div className="grid gap-4 group min-w-0 w-full">
      <div className="flex items-start gap-4 w-full">
        <p
          className={cn(
            'font-semibold text-[15px] text-text-paragraph bg-home-card px-2 h-fit rounded-full flex items-center justify-center cursor-pointer',
            active?.title === title && 'bg-primary-500 text-white',
          )}
          onClick={() => {
            handleJumpTime();
          }}
        >
          {chapterNumber}
        </p>

        <div className="space-y-3 w-full">
          <div className="flex justify-between items-center">
            <ReactMarkdown
              children={title}
              remarkPlugins={[remarkGfm]}
              components={{
                h3: ({ children, ...props }) => (
                  <h3
                    className={cn(
                      'font-semibold text-[15px] text-text-paragraph cursor-pointer',
                      active?.title === title && 'text-primary-500',
                    )}
                    onClick={() => {
                      handleJumpTime();
                    }}
                    {...props}
                  >
                    {children}
                  </h3>
                ),
                p: ({ children, ...props }) => (
                  <p
                    className={cn(
                      'font-semibold text-[15px] leading-[28px] text-text-paragraph cursor-pointer',
                      active?.title === title && 'text-primary-500',
                    )}
                    onClick={() => {
                      handleJumpTime();
                    }}
                    {...props}
                  >
                    {children}
                  </p>
                ),
              }}
            />

            <div
              className="cursor-pointer"
              onClick={() => {
                handleJumpTime();
              }}
            >
              {active?.title === title ? (
                <Icon.Audio4
                  className="w-5 ml-3 flex-shrink-0"
                  strokeColors={strokeColors}
                />
              ) : (
                <Icon.PlayIcon className="w-5 ml-3 flex-shrink-0 text-icon-main" />
              )}
            </div>
          </div>

          {summary.map((paragraph, index) => (
            <ReactMarkdown
              key={`chap-${chapterNumber}-summary-paragraph-${index}`}
              children={paragraph}
              remarkPlugins={[remarkGfm]}
              components={{
                h3: ({ children, ...props }) => (
                  <h3
                    key={`chap-${chapterNumber}-heading-${index}`}
                    className="font-semibold text-[15px] leading-[28px] text-text-paragraph"
                    {...props}
                  >
                    {children}
                  </h3>
                ),
                p: ({ children, ...props }) => (
                  <p
                    key={`chap-${chapterNumber}-paragraph-${index}`}
                    className="font-normal text-[15px] leading-[28px] w-full break-words pr-6 mb-6 text-text-paragraph"
                    {...props}
                  >
                    {children}
                  </p>
                ),
                code: ({ node, children, ...props }) => {
                  const isInline =
                    node &&
                    node.position &&
                    node.position.start.line === node.position.end.line;

                  return (
                    <CustomCode
                      inline={isInline}
                      chatId=""
                      className="scrollbar border-none bg-[#e7ebef] custom-code"
                      {...props}
                    >
                      {children}
                    </CustomCode>
                  );
                },
                pre: ({ children, ...props }) => (
                  <pre className="scrollbar mb-4" {...props}>
                    {children}
                  </pre>
                ),
              }}
            />
          ))}

          {timestamp_start && (
            <TimeStamps
              nextStart={nextTimeStart}
              prevEnd={previousTimeEnd}
              payload={{
                process_id: processId,
                timestamp_end,
                timestamp_start,
              }}
              start={timestamp_start}
              end={
                timestamp_end === 'NaN:NaN:000NaN'
                  ? '00:00:00.000'
                  : timestamp_end
              }
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default SingleChapter;
