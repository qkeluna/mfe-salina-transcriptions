/* eslint-disable prefer-destructuring */
import { type ClassValue, clsx } from 'clsx';
import {
  differenceInDays,
  differenceInHours,
  differenceInMinutes,
  differenceInMonths,
  differenceInSeconds,
  differenceInYears,
  addHours,
  intervalToDuration,
} from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { DateTime } from 'luxon';
import { twMerge } from 'tailwind-merge';
import { TRANSLATION_SERVICE } from './constants';

const date = new Date();

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getRelativeDate = (createdDate: string) => {
  return DateTime.fromISO(createdDate).plus({ hour: 8 }).toRelative();
};

export const getConvertedDate = (baseDate: Date) => {
  return addHours(new Date(baseDate), 8);
};

export const getDateDistance = (baseDate: Date) => {
  const interval = intervalToDuration({
    start: baseDate,
    end: date,
  });

  if (
    !interval.years &&
    !interval.months &&
    !interval.days &&
    !interval.minutes &&
    (interval.seconds || 0) < 60
  )
    return 'Just now';

  if (!interval.years && !interval.months && !interval.days) {
    return `${interval.minutes} minutes ago.`;
  }

  if (!interval.years && !interval.months) {
    return `${interval.days} days ago.`;
  }

  if (!interval.years) {
    return `${interval.months} months ago.`;
  }

  return `${interval.years} years ago.`;
};

export const getDateDistanceV1 = (
  baseDate: string,
  plus?: { h?: number; s?: number },
  firstLetterOnly?: boolean,
  hasAgoWords?: boolean,
) => {
  const relativeDateUpdated = DateTime.fromFormat(
    baseDate,
    'yyyy-MM-dd HH:mm:ss',
  )
    .plus({ hour: plus?.h, seconds: plus?.s })
    .toRelative();

  if (firstLetterOnly) {
    let timeAgo: string;
    const splitedDate = relativeDateUpdated?.split(' ');
    const wordTime = splitedDate?.[1];
    if (wordTime === 'months' || wordTime === 'month') {
      timeAgo = wordTime.substring(0, 2);
    } else {
      timeAgo = wordTime?.[0]!;
    }
    const time = splitedDate?.[0];
    const ago = splitedDate?.[2];

    return `${time}${timeAgo} ${hasAgoWords ? ago : ''}`;
  }

  return relativeDateUpdated;
};

export const getDateComparisonResult = (dateCreated: string) => {
  // Convert date_created to Luxon DateTime object
  const createdDate = DateTime.fromFormat(
    dateCreated || '',
    'yyyy-MM-dd HH:mm:ss',
  ).plus({
    hours: 8,
  });

  // Get the current date
  const currentDate = DateTime.now();

  // Calculate the date one year ago from the current date
  const oneYearAgo = currentDate.minus({ years: 1 });

  // Compare if date_created is exactly one year ago

  if (createdDate <= oneYearAgo) {
    // Return the word date if dateCreated is one year ago or more
    const formattedDate = createdDate.toFormat('LLL dd, yyyy');
    return formattedDate;
  }
  // Return the relative time otherwise
  return createdDate.toRelative({ locale: 'en', style: 'long' });
};

// get File Extension
export const getFileExtension = (fileName: string): string => {
  return fileName.split('.').pop() || '';
};

export const getTranslationService = (isWordCountMatch: boolean): string =>
  isWordCountMatch ? TRANSLATION_SERVICE.O1MINI : TRANSLATION_SERVICE.GPT4O;

export const formatDateAndTimeWithDateFns = (dateString: string) => {
  const currentDate = getConvertedDate(new Date(dateString));

  const dateFormatter = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: '2-digit',
  });

  const timeFormatter = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: 'numeric',
    hour12: true,
  });

  return {
    date: dateFormatter.format(currentDate),
    time: timeFormatter.format(currentDate),
  };
};

export const getImageUrl = (url: string, token: string): string => {
  if (!url) {
    return '';
  }

  // Make sure URL is properly formatted
  const imageUrl = `${window.location.origin}/resources/u/r/load/?url=${encodeURIComponent(url)}&token=${token}`;

  return imageUrl;
};

export const formatTimeAgoCompact = (baseDate: string | Date): string => {
  if (!baseDate || baseDate === '') return '';

  const now = new Date();
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  // safely parse backend date assuming UTC
  const dateToConvert = new Date(
    typeof baseDate === 'string' && !baseDate.endsWith('Z')
      ? `${baseDate}Z`
      : baseDate,
  );

  const zonedDate = toZonedTime(dateToConvert, timeZone);

  const seconds = differenceInSeconds(now, zonedDate);

  if (seconds < 0) {
    return 'Just now';
  }

  if (seconds < 60) {
    return `${seconds} ${seconds === 1 ? 'second' : 'seconds'} ago`;
  }

  const minutes = differenceInMinutes(now, zonedDate);
  if (minutes < 60) {
    return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
  }

  const hours = differenceInHours(now, zonedDate);
  if (hours < 24) {
    return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  }

  const months = differenceInMonths(now, zonedDate);
  if (months < 1) {
    const days = differenceInDays(now, zonedDate);
    return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  }

  if (months < 12) {
    return `${months} ${months === 1 ? 'month' : 'months'} ago`;
  }

  const years = differenceInYears(now, zonedDate);
  return `${years} ${years === 1 ? 'year' : 'years'} ago`;
};
