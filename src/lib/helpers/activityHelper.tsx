/* eslint-disable react/no-array-index-key */
import { GlobalSearch } from '@/assets/icons/GlobalSearch';
import { AiIdea } from '@/assets/icons/AiIdea';
import { CheckCircledIcon } from '@radix-ui/react-icons';
import ActivityTrackerItem from '@/components/customs/Chat/ActivityTrackerItem';
import { ActivityItem } from '../typings/IBebotChatHistory';
import { containsKeywords } from './boolHelpers';
import { processDoneKeywords, processGeneratingKeywords } from '../constants';

// render value result type
interface RenderValueResult {
  elements?: JSX.Element[];
  text?: string;
}

// returns the icon for the current activity
export const getActivityIcon = (
  activity: string | undefined,
  prev:
    | Array<{ activity: string; status: string; steps: any[] }>
    | ActivityItem[],
  index?: number,
) => {
  if (!activity) return undefined;

  if (!prev || prev.length === 0 || index === 0) {
    return <GlobalSearch className="-ml-[2px]" />;
  }

  if (containsKeywords(activity, processGeneratingKeywords)) {
    return <AiIdea className="-ml-[2px]" />;
  }

  if (containsKeywords(activity, processDoneKeywords)) {
    return (
      <CheckCircledIcon
        className="-ml-[5px]"
        color="#32D291"
        height={26}
        width={26}
      />
    );
  }

  return undefined;
};

// render values of different data types for data object
export const renderValue = (value: any, key?: string): RenderValueResult => {
  // handle sub_questions key
  if (key === 'sub_questions' && Array.isArray(value)) {
    return {
      elements: value.map((question, index) => (
        <ActivityTrackerItem
          key={`sub-question-${index}`}
          query={{
            queryText: question,
            index,
          }}
        />
      )),
    };
  }

  // handle related_terms key
  if (key === 'related_terms' && typeof value === 'object' && value !== null) {
    const termsList = Object.values(value)
      .map((termArray) =>
        Array.isArray(termArray) ? termArray.join(', ') : '',
      )
      .filter(Boolean)
      .join(', ');

    return {
      text: `Related terms: ${termsList}`,
    };
  }

  // handle standard cases
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return {
      text: String(value),
    };
  }

  // handle array cases
  if (Array.isArray(value)) {
    return {
      text: value
        .map((item) => renderValue(item).text)
        .filter(Boolean)
        .join(', '),
    };
  }

  // handle object cases
  if (typeof value === 'object' && value !== null) {
    return {
      text: Object.entries(value)
        .map(([k, v]) => `${k}: ${renderValue(v).text}`)
        .join(', '),
    };
  }

  return { text: '' };
};

// checks if the new entry is a duplicate by comparing its title with the previous items in the timeline
export const isDuplicate = (item: ActivityItem, newEntry: ActivityItem) => {
  if (!item?.title?.trim() || !newEntry?.title?.trim()) return false;

  return item.title === newEntry.title;
};
