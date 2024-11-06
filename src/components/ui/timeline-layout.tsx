/* eslint-disable react/no-array-index-key */
import {
  Timeline,
  TimelineConnector,
  TimelineHeader,
  TimelineItem,
  TimelineTitle,
} from '@/components/ui/timeline';
import {
  processDoneKeywords,
  processGeneratingKeywords,
} from '@/lib/constants';
import { containsKeywords } from '@/lib/helpers/boolHelpers';
import { z } from 'zod';
import { activityMetadataSchema } from '@/schema/bebot';
import { AnimatedLoader } from '../customs/AnimatedLoader/AnimatedLoader';

interface TimelineElement {
  id: number;
  title: string;
  date?: string;
  description?: React.ReactNode;
  icon?: React.ReactNode;
}

interface TimelineLayoutProps {
  items: TimelineElement[]; // Replace any[] with the actual type of items.
  isTimeline?: boolean;
  getDisplayTime?: (elapsedTime: number) => string;
  activities?: Array<z.infer<typeof activityMetadataSchema>>;
}

export const TimelineLayout = ({
  items,
  isTimeline,
  getDisplayTime,
  activities,
}: TimelineLayoutProps) => {
  return (
    <Timeline>
      {items.length > 0 &&
        items.map((item, index) => {
          const isFirstItem = index === 0;
          const isLastItem = index === items.length - 1;

          const isProcessing =
            isLastItem &&
            !containsKeywords(
              item.title,
              processDoneKeywords,
              processGeneratingKeywords,
            );

          const hasCustomIcon = containsKeywords(
            item.title,
            processDoneKeywords,
            processGeneratingKeywords,
          );

          return (
            <TimelineItem key={`timeline-item-${index}`} className="pb-0">
              {/* {index + 1 !== items.length && (
              <TimelineConnector
                className={`${index === items.length - 2 ? 'opacity-0' : ''}`}
              />
            )} */}
              {isProcessing && !isFirstItem && (
                <AnimatedLoader
                  className="absolute left-[24px] -translate-x-1/2 text-[#32D291]"
                  height={18}
                  width={18}
                />
              )}
              {!isFirstItem && !isProcessing && !hasCustomIcon && (
                <TimelineConnector />
              )}
              <TimelineHeader
                key={`timeline-${index}`}
                style={{
                  marginBottom: 0,
                }}
                className={`${
                  processGeneratingKeywords.some((keyword) =>
                    item.title.includes(keyword),
                  ) && 'mt-0.5'
                }`}
              >
                {(index === 0 ||
                  index === items.length - 2 ||
                  index === items.length - 1) && (
                  <span className="size-4 -mt-1">{item.icon}</span>
                )}
                <TimelineTitle
                  className={`flex flex-col ${
                    !(
                      index === 0 ||
                      index === items.length - 2 ||
                      index === items.length - 1
                    ) && 'ml-8'
                  }`}
                >
                  {isTimeline && getDisplayTime ? (
                    <span className="text-[#939393] text-xs">
                      {getDisplayTime(index)}s
                    </span>
                  ) : (
                    <span className="text-[#939393] text-xs">
                      {activities?.[index]?.duration ?? '0.00'}s
                    </span>
                  )}
                  {item.title}
                </TimelineTitle>
              </TimelineHeader>
              <div className={`${isTimeline ? 'ml-8' : 'ml-4'}`}>
                {item.description && item.description}
              </div>
            </TimelineItem>
          );
        })}
    </Timeline>
  );
};
