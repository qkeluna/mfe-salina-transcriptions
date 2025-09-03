/* eslint-disable import/no-cycle */
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-plusplus */
/* eslint-disable no-param-reassign */
/* eslint-disable no-restricted-syntax */
import { TranslatedData } from '@/zustand/stores/translateStore';
import ObjectID from 'bson-objectid';
import Pako from 'pako';
import {
  AUDIO_FILES,
  EXTENSION_NAME_REGEX,
  FOOTNOTES_CONTAINER_REGEX,
  FOOTNOTES_REGEX,
  REDIRECT_TIMEOUT,
  TIMESTAMP_FORMTAT_REGEX,
  TRANSCRIPT_YT,
} from '../constants';
import { modalLang } from '../lang/modalLang';
import { allLanguage } from '../static/languages/Languages';
import { IChapterInter } from '../typings/IChapterInter';
import { CloseCaptionCounter } from '../typings/IProcessedVid';
import { ITranscribeSchema } from '../typings/ISalina';
import {
  TranscribeSegment,
  TranscribeWord,
  TranscriptByParagraphsWithoutSentences,
} from '../typings/salinaV2/ISalinaTranscribe';
import {
  TranslatedCloseCaption,
  TranslatedTimestampData,
  TranslatedWords,
} from '../typings/salinaV2/ISalinaTranslated';
import { convertMimeToExtension } from './convertFileString';

type MenuItem = {
  label: string;
  value: string;
  for: string;
};

export const checkIfAllEmptyTimestamps = (data: any[]) => {
  return data.every((item) => item.timestamp_text === '');
};

/* eslint-disable no-case-declarations */
/**
 * Determine if all values in the object are false.
 * @param {Object} object - The object to check.
 * @returns {boolean} - Returns true if not all values are true.
 */
export const isObjectTrue = (object: Object) => {
  return !Object.values(object).every((item) => item);
};

/**
 * Check if any value in the object is true.
 * @param {Object} object - The object to check.
 * @returns {boolean} - Returns true if at least one value is true.
 */
export const isSomeObjectTrue = (object: Object) => {
  return Object.values(object).some((item) => item);
};

/**
 * Convert seconds to a human-readable duration format.
 * @param {number} time - The time in seconds.
 * @returns {string} - The formatted duration string.
 */
export const secondsToDuration = (time: number) => {
  const totalSeconds = Math.floor(time);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);

  const hourSuffix = totalHours === 1 ? 'hr' : 'hrs';
  const minuteSuffix = totalMinutes % 60 === 1 ? 'min' : 'mins';
  const secondSuffix = totalSeconds % 60 === 1 ? 'sec' : 'secs';

  const hourDuration = totalHours > 0 ? `${totalHours} ${hourSuffix}` : '';
  const minuteDuration =
    totalMinutes % 60 > 0 ? `${totalMinutes % 60} ${minuteSuffix}` : '';
  const secondDuration =
    totalSeconds % 60 > 0 ? `${totalSeconds % 60} ${secondSuffix}` : '';

  const durationParts = [hourDuration, minuteDuration, secondDuration].filter(
    Boolean,
  );

  return durationParts.join(' ');
};

/**
 * Convert a timestamp string to seconds.
 * @param {string} timeString - The timestamp string in the format HH:MM:SS.
 * @returns {string} - The total seconds as a string or an empty string if invalid.
 */
export const toSeconds = (timeString: string) => {
  if (!TIMESTAMP_FORMTAT_REGEX.test(timeString)) return '';

  return timeString
    .split(':')
    .reduce((acc, time) => (60 * Number(acc) + Number(time)).toString());
};

/**
 * Convert a timestamp string to total seconds.
 * @param {string} timestamp - The timestamp string in the format HH:MM:SS[.SSS].
 * @returns {number} - The total seconds.
 */
export const timestampToSeconds = (timestamp: string): number => {
  if (!TIMESTAMP_FORMTAT_REGEX.test(timestamp)) return 0;

  const [hours, minutes, seconds, milliseconds] = timestamp
    .split(/[:.]/)
    .map(Number);
  const totalSeconds = hours * 3600 + minutes * 60 + seconds;
  return milliseconds ? totalSeconds + milliseconds / 1000 : totalSeconds;
};

/**
 * Convert a timestamp string to an object containing seconds, minutes, and hours.
 * @param {string} timestamp - The timestamp string in the format HH:MM:SS.
 * @returns {Object} - An object with seconds, minutes, and hours.
 */
export const timestampConverter = (timestamp: string) => {
  if (!TIMESTAMP_FORMTAT_REGEX.test(timestamp)) return {};

  const [hours, minutes, seconds] = timestamp.split(/[:.]/).map(Number);
  const totalSeconds = hours * 3600 + minutes * 60 + seconds;

  const totalMinutes = hours * 60 + minutes;

  return {
    seconds: totalSeconds,
    minutes: totalMinutes,
    hours,
  };
};

/**
 * Check if the provided file name is a valid video type.
 * @param {string} name - The file name to check.
 * @returns {boolean} - Returns true if the file type is valid.
 */
export const videoFileTypeChecker = (name: string) => {
  const splitName = name ? name.split('.') : [];
  const type = splitName[splitName.length - 1];

  const fileList = modalLang.uploadVideo.validVids
    .toLocaleLowerCase()
    .split(', ');

  const acceptedType = fileList;

  return acceptedType.includes(type);
};

/**
 * Check if the provided file name is a valid file type.
 * @param {string} name - The file name to check.
 * @returns {boolean} - Returns true if the file type is valid.
 */
export const fileTypeChecker = (name: string) => {
  const splitName = name.split('.');
  const type = splitName[splitName.length - 1];

  const fileList = modalLang.uploadFiles.validFiles.toLowerCase().split(', ');

  const acceptedType = fileList;

  return acceptedType.includes(type);
};

/**
 * Remove the file extension from a file name.
 * @param {string} fileName - The file name to process.
 * @returns {string} - The file name without the extension.
 */
export const removeFileExtension = (fileName: string) => {
  return fileName.replace(EXTENSION_NAME_REGEX, '');
};

/**
 * Extract the hostname from a URL.
 * @param {string} url - The URL to process.
 * @returns {string} - The extracted hostname.
 */
export const getHostname = (url: string) => {
  if (!url) return '';

  let newUrl: string = url;

  if (!/^https?:\/\//i.test(url)) {
    newUrl = `https://${url}`;
  }

  const urlParts = new URL(newUrl).hostname.split('.');

  if (urlParts.length <= 2) {
    return newUrl?.replace(/.+\/\/|www.|\..+/g, '');
  }

  return urlParts[1];
};

/**
 * Determine the file type for uploaded files based on their name.
 * @param {string} name - The file name to check.
 * @returns {string} - Returns 'audio' or 'video'.
 */
export const uploadFileTypeChecker = (name: string) => {
  const validateName = name || '';

  const match = validateName.match(EXTENSION_NAME_REGEX);

  const lowercaseAudioFiles = AUDIO_FILES.map((file) => file.toLowerCase());

  if (match) {
    const auioFile = lowercaseAudioFiles.includes(match[0].replace('.', ''));

    return auioFile ? 'audio' : 'video';
  }

  return 'video';
};

/**
 * Get the file type for a transcript based on its information.
 * @param {Object} transcriptInfo - The transcript information object.
 * @returns {string} - The file type or hostname.
 */
export const getFileTypeForTranscript = ({
  transcriptInfo,
}: {
  transcriptInfo: ITranscribeSchema;
}) => {
  if (transcriptInfo?.file_type !== TRANSCRIPT_YT) {
    return transcriptInfo?.upload_file_type;
  }
  return getHostname(transcriptInfo?.video_source);
};

/**
 * Get the second-level hostname from a URL.
 * @param {string} url - The URL to process.
 * @returns {string} - The second-level hostname.
 */
export const getHostNamev2 = (url: string) => {
  return new URL(url).hostname.split('.')[1];
};

/**
 * Extract the video ID from a URL based on its hostname.
 * @param {string} url - The URL to process.
 * @returns {string} - The extracted video ID or 'none'.
 */
export const getVideoId = (url: string) => {
  const hostname = getHostname(url);

  switch (hostname) {
    case 'bbc':
    case 'twitch':
    case 'soundcloud':
      const twitch = url.split('/');
      return twitch[twitch.length - 1];
    case 'facebook':
    case 'youtube':
    case 'music':
    case 'tunein':
      const fbYtTunein = url.split('=');
      return fbYtTunein[fbYtTunein.length - 1];
    default:
      return 'none';
  }
};

/**
 * Format bytes into a human-readable string.
 * @param {number} bytes - The number of bytes.
 * @returns {string} - The formatted byte string.
 */
export function formatBytes(bytes: number) {
  const decimals = 2;
  if (!+bytes) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['b', 'kb', 'mb', 'gb', 'tb', 'pb', 'eb', 'zp', 'yb'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / k ** i).toFixed(dm))}${sizes[i]}`;
}

/**
 * Clean a response string by removing unwanted characters.
 * @param {string} response - The response string to clean.
 * @returns {Promise<string[]>} - The cleaned string array.
 */
const cleanString = async (response: string) => {
  const splitText = response.split('}{');
  const cleanText = splitText.map((item) =>
    item
      .replace(`"content": "`, '')
      .replace(/"$/, '')
      .replace('{', '')
      .replace('}', '')
      .replace('\\"', '"')
      .replace('\\n\\n', '\n\n')
      .replace('\\n', '\n')
      .replace('\\u', ''),
  );

  return cleanText;
};

/**
 * Parse a response string into an array of cleaned strings.
 * @param {string} response - The response string to parse.
 * @returns {Promise<string[]>} - The parsed string array.
 */
export const parseResponse = async (response: string) => {
  const cleanText = await cleanString(response);

  cleanText.pop();
  cleanText.pop();

  return cleanText;
};

/**
 * Check if a line contains a timestamp keyword.
 * @param {string} line - The line to check.
 * @returns {boolean} - Returns true if it contains a timestamp keyword.
 */
function timeStampKeyword(line: string) {
  return (
    line.startsWith('Timestamp') ||
    line.startsWith('TimeStamp') ||
    line.startsWith('Time:') ||
    line.startsWith('Start time -')
  );
}

/**
 * Format seconds from a string to a specific format.
 * @param {string} seconds - The seconds string to format.
 * @returns {string} - The formatted seconds string.
 */
export const secondsFormating = (seconds: string): string => {
  if (seconds.includes(':')) {
    const formattedSec = seconds.replace(':', '.');
    return formattedSec;
  }
  return seconds;
};

/**
 * Transform cleaned text into an array of chapter objects.
 * @param {any} cleanedText - The cleaned text to transform.
 * @returns {IChapterInter[]} - The array of chapter objects.
 */
export function transformText(cleanedText: any) {
  const chapters: IChapterInter[] = [];
  let currentID = 0;

  let currentChapter: IChapterInter = {
    id: 0,
    title: '',
    timestamp: [],
    summary: '',
  };

  const timeInSecondStart = /^(\(?\d+\.?:?\d+)/;
  const chapterRegex = /^((\**)?Chapter (\d+): |\d+\. )/;
  const chapterRegex1 = /^(Chapter (\d+))/;
  const chapterRegexWithDash = /^Chapter (\d+) - /;
  const chapterTitleWord = /^Title: /;
  const chapterRegexWithLetters = /Chapter [A-Za-z]+:/;
  const romanNumeralPattern = /^\s?[IVXLCDM]+\./;
  const timeInSeconds = /(\d+\.?:?\d+s?)\s*-*[a-zA-Z]*–*:?>?\s*(\d+\.?:?\d+s?)/;

  for (const line of cleanedText) {
    if (
      chapterRegex.test(line) ||
      chapterRegex1.test(line) ||
      chapterTitleWord.test(line) ||
      chapterRegexWithDash.test(line) ||
      chapterRegexWithLetters.test(line) ||
      romanNumeralPattern.test(line)
    ) {
      const keyWordChapter =
        !chapterRegex.test(line) && chapterRegex1.test(line) && line;

      const newTitleIndex = cleanedText.indexOf(keyWordChapter) + 1;

      const matches = line.match(timeInSeconds);

      const chapterWithNumber = line
        .replace(chapterRegex, '')
        .replace(chapterRegex1, '')
        .replace(chapterTitleWord, '')
        .replace(chapterRegexWithDash, '')
        .replace(chapterRegexWithLetters, '')
        .replace(timeInSeconds, '')
        .replace('**', '')
        .replace(romanNumeralPattern, '')
        .replace('()', '');

      if (Object.keys(currentChapter).length) {
        chapters.push(currentChapter);
      }

      currentID += 1;

      currentChapter = {
        id: currentID,
        title:
          newTitleIndex === 0 ? chapterWithNumber : cleanedText[newTitleIndex],
        timestamp: matches ? [matches?.[1], '', matches?.[2]] : [],
        summary: '',
      };
    } else if (timeStampKeyword(line) || timeInSecondStart.test(line)) {
      const matches = line.replace(')', '').match(timeInSeconds);

      if (!matches) {
        currentChapter.timestamp = line
          .replace('Timestamp: ', '')
          .replace('Timestamp:', '')
          .replace('TimeStamp: ', '')
          .replace('Timestamp ', '')
          .replace('Timestamp', '')
          .replace('TimeStamp ', '')
          .replace('Time: ', '')
          .replace('Start time -', '')
          .trim()
          .split(' ');
      } else {
        const formattedSecondsIndex1 = secondsFormating(matches[1]).replace(
          /[a-z]/,
          '',
        );

        const formattedSecondsIndex2 = secondsFormating(matches[2]).replace(
          /[a-z]/,
          '',
        );
        currentChapter.timestamp = [
          formattedSecondsIndex1,
          '',
          formattedSecondsIndex2,
        ];
      }
    } else if (line.startsWith('Summary:') || line) {
      const matches = line.match(timeInSeconds);

      if (matches !== null) {
        currentChapter.timestamp = [matches?.[1], '', matches?.[2]];
      }

      currentChapter.summary += line
        .replace(currentChapter.title, '')
        .replace('Timestamp:', '')
        .replace('Summary: ', '')
        .replace('Summary:', '')
        .replace(timeInSeconds, '')
        .replace('()', '')
        .replace(/^Chapter/, '')
        .replace(/(\d+):/, '')
        .trim();
    }
  }

  if (Object.keys(currentChapter).length !== 0) {
    chapters.push(currentChapter);
  }

  return chapters;
}

/**
 * Convert seconds to a timestamp string in HH:MM:SS format.
 * @param {number} time - The time in seconds.
 * @returns {string} - The formatted timestamp string.
 */
export const convertSecondsToTimestamp = (time: number) => {
  if (typeof time === 'string') return 'cannot convert string value';

  const totalMinutes = Math.floor(time / 60);
  const totalSecs = (time % 60).toFixed(3).padStart(6, '0');
  const totalHours = Math.floor(totalMinutes / 60)
    .toString()
    .padStart(2, '0');
  const totalMins = (totalMinutes % 60).toString().padStart(2, '0');

  return `${totalHours}:${totalMins}:${totalSecs}`;
};

/**
 * Truncate a file name to a specified maximum length.
 * @param {Object} values - The object containing the file name and max length.
 * @returns {string} - The truncated file name.
 */
export const truncatedFileName = (values: {
  value: string;
  maxLength?: number;
}) => {
  const newName =
    values.value.length > 15
      ? `${values.value.slice(0, values.maxLength || 35)}...`
      : values.value;

  return newName;
};

/**
 * Redirect to the home page after a specified timeout.
 * @param {function} [callback] - Optional callback function to execute after redirection.
 */
export const redirectToHome = (callback?: () => void) => {
  setTimeout(() => {
    window.location.replace('/');
    if (callback) {
      callback();
    }
  }, REDIRECT_TIMEOUT);
};

/**
 * Extract server error messages from an error object.
 * @param {any} error - The error object to extract messages from.
 * @returns {Object} - An object containing server response, message, and detail.
 */
export const extractServerErrorMessage = (error: any) => {
  if (!error) return {};

  const errorMessage = error;

  return {
    serverResponse:
      typeof errorMessage === 'object'
        ? errorMessage.response?.data.server_response
        : errorMessage,

    message:
      typeof errorMessage === 'object'
        ? errorMessage.response?.data.message
        : errorMessage,

    detail:
      typeof errorMessage === 'object'
        ? errorMessage.response?.data.detail
        : errorMessage,
  };
};

/**
 * Calculate the total percentage from an array of numbers.
 * @param {number[]} parameters - The array of numbers to calculate the percentage from.
 * @returns {number} - The calculated percentage.
 */
export const getTotalPercentage = (parameters: number[]) => {
  const percentage = parameters.reduce((accumulator, value) => {
    return accumulator + value / parameters.length;
  }, 0);
  return Math.floor(percentage);
};

/**
 * Get the active sort name from a menu item based on the current parameter value.
 * @param {Object} params - The parameters containing menu items and the current value.
 * @returns {Object} - An object containing the label and value of the active sort.
 */
export const getActiveSortName = ({
  menuItems,
  paramsValue,
}: {
  menuItems: MenuItem[];
  paramsValue: string;
}) => {
  const currentActive = menuItems.find(
    (active) => active.value === paramsValue,
  );
  return {
    label: currentActive?.label || '',
    value: currentActive?.value || '',
  };
};

/**
 * Extract the timestamp start values from an array of URLs.
 * @param {string[] | undefined} urls - The array of URLs to extract from.
 * @returns {string[]} - The array of extracted timestamp start values.
 */
export const extractTimestampStart = (urls: string[] | undefined) => {
  if (urls === undefined) return [];

  const regex = /reference=(\d+)/;

  const timestampStarts = urls.map((url) => {
    const decodedUrl = decodeURIComponent(url);
    const match = decodedUrl.match(regex);
    if (match && match.length > 1) {
      return match[1].replace(/"/g, '');
    }
    return null; // or any other value to indicate no match
  });

  return timestampStarts;
};

/**
 * Convert seconds to a human-readable format in hours, minutes, and seconds.
 * @param {number} seconds - The time in seconds.
 * @returns {string} - The formatted time string.
 */
export const convertSecondsToMinsAndHrs = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = (seconds % 60).toFixed(2);

  if (hours > 0) {
    return `${hours} h, ${minutes}m, and ${remainingSeconds}s`;
  }
  if (minutes > 0) {
    return `${minutes}m and ${remainingSeconds}s`;
  }

  const secWithTwoDecimals = Number(seconds.toFixed(2));
  return `${
    seconds < 1 ? Math.round(secWithTwoDecimals * 100) : secWithTwoDecimals
  }s`;
};

/**
 * Decode HTML content from a string.
 * @param {string} html - The HTML string to decode.
 * @returns {string} - The decoded text.
 */
export const textAreaValue = (html: string) => {
  const txt = document.createElement('textarea');
  txt.innerHTML = html;
  return txt.value;
};

/**
 * Count the number of words in a given text.
 * @param {Object} text - The text object containing the text to count.
 * @returns {number} - The word count.
 */
const wordCounter = ({ text }: { text: string }) => {
  return text.trim().split(/\s+/).length;
};

/**
 * Calculate words per second (WPS) from text and timing information.
 * @param {CloseCaptionCounter} params - The parameters containing text and timing.
 * @returns {number} - The calculated WPS.
 */
export const calculateWps = ({
  text,
  endTimeInSec,
  startTimeInSec,
}: CloseCaptionCounter) => {
  if (!endTimeInSec || !startTimeInSec) return 0;

  const wordCount = wordCounter({ text });
  const timeTaken = endTimeInSec - startTimeInSec;

  let wps = 0;

  if (timeTaken !== 0) {
    wps = wordCount / timeTaken;
  } else {
    wps = wordCount / 1;
  }

  return wps;
};

/**
 * Calculate words per minute (WPM) from text and timing information.
 * @param {CloseCaptionCounter} params - The parameters containing text and timing.
 * @returns {number} - The calculated WPM.
 */
export const calculateWpm = ({
  text,
  startTimeInSec,
  endTimeInSec,
}: CloseCaptionCounter) => {
  if (!endTimeInSec || !startTimeInSec) return 0;

  const wordCount = wordCounter({ text });
  const timeTaken = endTimeInSec - startTimeInSec;

  let cps = 0;

  if (timeTaken !== 0) {
    cps = wordCount / timeTaken;
  } else {
    cps = wordCount / 1;
  }

  const wpm = cps * 60;

  return wpm;
};

/**
 * Calculate characters per second (CPS) from text and timing information.
 * @param {CloseCaptionCounter} params - The parameters containing text and timing.
 * @returns {number} - The calculated CPS.
 */
export const calculateCps = ({
  text,
  endTimeInSec,
  startTimeInSec,
}: CloseCaptionCounter) => {
  if (!endTimeInSec || !startTimeInSec) return 0;

  const characterCount = text.length;
  const timeTaken = endTimeInSec - startTimeInSec;

  let cps = 0;

  if (timeTaken !== 0) {
    cps = characterCount / timeTaken;
  } else {
    cps = characterCount / 1;
  }

  return cps;
};

/**
 * Calculate characters per minute (CPM) from text and timing information.
 * @param {CloseCaptionCounter} params - The parameters containing text and timing.
 * @returns {number} - The calculated CPM.
 */
export const calculateCpm = ({
  text,
  endTimeInSec,
  startTimeInSec,
}: CloseCaptionCounter) => {
  if (!endTimeInSec || !startTimeInSec) return 0;

  const characterCount = text.length;
  const timeTaken = endTimeInSec - startTimeInSec;

  let cps = 0;

  if (timeTaken !== 0) {
    cps = characterCount / timeTaken;
  } else {
    cps = characterCount / 1;
  }
  const cpm = cps * 60;

  return cpm;
};

/**
 * Calculate characters per line (CPL) from text.
 * @param {CloseCaptionCounter} params - The parameters containing text.
 * @returns {number} - The character count.
 */
export const calculateCpl = ({ text }: CloseCaptionCounter) => {
  const characterCount = text.length;

  return characterCount;
};

/**
 * Generate a payload for instructbot based on prompts and selected options.
 * @param {Object} params - The parameters containing prompts and options.
 * @returns {Object} - The generated instructbot payload.
 */
export const generateInstructbotPayload = ({
  prompts,
  selectedOption,
  editableContentPrompts,
  fileAttachment,
}: {
  prompts: any[];
  selectedOption: string;
  editableContentPrompts: string;
  fileAttachment: File[];
}) => {
  const promptVariables = prompts?.map((prompt, index) => {
    const { tool, mode } = prompt;

    let variableValue = prompt.value;

    let fileIndexCounter = 0;
    let videoIndexCounter = 0;

    if (prompt.mode === 'multipleChoice') {
      variableValue = selectedOption;
    }

    const validVids = modalLang.uploadVideo.validVids
      .split(', ')
      .map((ext) => ext.trim());
    const filetype = convertMimeToExtension(fileAttachment[index]?.type);
    const isValidVid = validVids.includes(filetype);

    return {
      [prompt.key]: {
        value: variableValue,
        tool,
        mode,
        fileIndex:
          !isValidVid && mode === 'fileUpload' ? fileIndexCounter++ : null,
        videoIndex:
          isValidVid && mode === 'fileUpload' ? videoIndexCounter++ : null,
        isVideo: isValidVid,
      },
    };
  });

  const div = document.createElement('div');
  div.innerHTML = editableContentPrompts;

  div.querySelectorAll('span').forEach((span, index) => {
    if (prompts && prompts[index]) {
      const { key } = prompts[index];
      span.textContent = `{{${key}}}`;
    }
  });

  let instruction = div.textContent || '';
  instruction = instruction.replace(/(\r\n|\n|\r)/gm, ' ');
  instruction = instruction.trim();

  return {
    promptVariables,
    instruction,
  };
};

/**
 * Process input prompts into a key-value pair format.
 * @param {Object} params - The parameters containing prompts input.
 * @returns {Object[]} - The combined key-value pairs.
 */
export const instructFormInput = ({
  promptsInput,
}: {
  promptsInput: any[];
}) => {
  if (Array.isArray(promptsInput)) {
    const combinedKeyValuePair = promptsInput.map((item) => ({
      key: item.display_name,
      value: item.value,
      mode: item.mode,
      tool: item.tools,
    }));
    return combinedKeyValuePair;
  }
  return [];
};

/**
 * Display footnotes in the content based on sources.
 * @param {Object} params - The parameters containing content and sources.
 * @returns {string} - The content with footnotes displayed.
 */
export const displayFootNote = ({
  content,
  sources,
  isSharedInPublic,
}: {
  content: string;
  sources: any[];
  isSharedInPublic?: boolean;
}) => {
  const replacedContent = content
    .replace(FOOTNOTES_REGEX, '')
    .replace(/\s*"marker":\s*"End of Sources"*/, '');

  if (isSharedInPublic) {
    return replacedContent.replace(FOOTNOTES_CONTAINER_REGEX, '');
  }
  if (sources?.length === 0)
    return replacedContent.replace(FOOTNOTES_CONTAINER_REGEX, '');

  const result = replacedContent.replace(FOOTNOTES_CONTAINER_REGEX, (match) => {
    const innerRegex = /\[(\d+)\]/;
    const idRegex = /#\s*\((\d+)\)/;
    const numberMatch = innerRegex.exec(match);
    const idMatch = match.match(idRegex);

    if (numberMatch && match[1] && idMatch) {
      const id = idMatch[1];
      const index = numberMatch[1];
      const source = sources.find((src) => src.source_id === Number(id));
      return source ? `[${index}](${source.links})` : '';
    }

    return '';
  });

  return result;
};

/**
 * Display initial footnotes from the content based on a regex.
 * @param {Object} params - The parameters containing regex and content.
 * @returns {any[]} - The parsed initial footnotes.
 */
export const displayInitalFootnotes = ({
  regex,
  content,
}: {
  regex: RegExp;
  content: string;
}) => {
  const matches = content.match(regex);

  if (matches) {
    const match = matches[0];

    try {
      const parsedContent = JSON.parse(
        match.replace(/^\s*"sources":\s*/, '').replace(/(\n)/g, ' '),
      ) as any[];

      if (parsedContent) {
        return parsedContent;
      }
    } catch (error) {
      // Handle JSON parse error
    }

    return [];
  }

  return [];
};

/**
 * Generate a modified instruction message from editable content and prompts.
 * @param {Object} params - The parameters containing content and prompts.
 * @returns {string} - The modified instruction message.
 */
export const generateMessageInstructMessagePromt = ({
  contentEditableValue,
  arrayPromts,
}: {
  contentEditableValue: string;
  arrayPromts: any[];
}) => {
  const div = document.createElement('div');
  div.innerHTML = contentEditableValue;

  div.querySelectorAll('span').forEach((span, index) => {
    if (arrayPromts && arrayPromts[index]) {
      const { key } = arrayPromts[index];
      span.textContent = `{{${key}}}`;
    }
  });

  let modifiedPrompt = div.textContent || '';
  modifiedPrompt = modifiedPrompt.replace(/(\r\n|\n|\r)/gm, ' ');
  modifiedPrompt = modifiedPrompt.trim();

  return modifiedPrompt;
};

/**
 * Check if the user is on a mobile device.
 * @returns {boolean} - Returns true if on a mobile device.
 */
export const isInMobileDevice = () => {
  const userAgent = window.navigator.userAgent.toLowerCase();
  const mobileDevices = [
    /android/i,
    /webos/i,
    /iphone/i,
    /ipad/i,
    /ipod/i,
    /blackberry/i,
    /windows phone/i,
  ];

  return mobileDevices.some((device) => userAgent.match(device));
};

export const decompressBase64 = (compressedBase64: string) => {
  try {
    const compressedData = Uint8Array.from(atob(compressedBase64), (c) =>
      c.charCodeAt(0),
    ); // Decode Base64
    const decompressedData = Pako.ungzip(compressedData, { to: 'string' }); // Decompress

    return JSON.parse(decompressedData);
  } catch (error) {
    console.error('Decompression error:', error);
    // setDecompressedText('Error decompressing data.');
    return '';
  }
};

export const populateSegments = (data: TranscribeSegment[]) => {
  return data.map((item, index) => {
    return {
      ...item,
      segment_idx: index,
      timestamp_cpl: calculateCpl({ text: item.timestamp_text }),
      timestamp_cpm: calculateCpm({
        text: item.timestamp_text,
        endTimeInSec: timestampToSeconds(item.timestamp_end),
        startTimeInSec: timestampToSeconds(item.timestamp_start),
      }),
      timestamp_wpm: calculateWpm({
        text: item.timestamp_text,
        endTimeInSec: timestampToSeconds(item.timestamp_end),
        startTimeInSec: timestampToSeconds(item.timestamp_start),
      }),
      timestamp_cps: calculateCps({
        text: item.timestamp_text,
        endTimeInSec: timestampToSeconds(item.timestamp_end),
        startTimeInSec: timestampToSeconds(item.timestamp_start),
      }),
      timestamp_wps: calculateWps({
        text: item.timestamp_text,
        endTimeInSec: timestampToSeconds(item.timestamp_end),
        startTimeInSec: timestampToSeconds(item.timestamp_start),
      }),
      words: item.words?.map((word) => {
        return {
          ...word,
          timestamp_text: word.timestamp_text,
        };
      }),
      proofread: false,
    };
  });
};

export const confidenceColor = (
  confidence: number,
  theme: string,
  isHighlightedForOption3?: boolean,
) => {
  let className = '';

  if (confidence < 0.8) {
    className += ' bg-[#FFFEC5]';

    if (theme !== 'light' || isHighlightedForOption3) {
      className += ' text-black';
    }
  }

  return className;
};

export const confidenceColorForTiptap = (confidence: number, theme: string) => {
  if (confidence < 0.8) {
    return theme === 'light'
      ? "style='background-color: #FFFEC5; color: white'"
      : "style='background-color: #FFFEC5; color: black'";
  }
  return '';
};

export const addWhiteSpaces = (htmlContent: string) => {
  return htmlContent
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

export const populateSegmentText = (data: TranslatedCloseCaption[]) => {
  return data.map((item) => {
    return {
      ...item,
      timestamp_text: item.words.map((word) => word.timestamp_text).join(' '),
    };
  });
};

export const populateTranslatedWords = (data: TranslatedTimestampData[]) => {
  return data.map((root) => {
    const rootWords: TranslatedWords[] = [];

    const updatedSentences = root.sentences.map((sentence) => {
      const filteredWords =
        sentence.words?.filter((word) => word.timestamp_text.trim() !== '') ||
        [];

      rootWords.push(...filteredWords);

      return { ...sentence, words: filteredWords };
    });

    return { ...root, sentences: updatedSentences, words: rootWords };
  });
};

export interface Timestamp {
  timestamp_start: string;
  timestamp_end: string;
}

export const removeDuplicateObjectBaseOnTimestamp = <T extends Timestamp>(
  objectArray: T[],
): T[] => {
  const seenStarts = new Set<string>();
  const seenEnds = new Set<string>();

  return objectArray.filter((obj) => {
    const hasDuplicateStart = seenStarts.has(obj.timestamp_start);
    const hasDuplicateEnd = seenEnds.has(obj.timestamp_end);

    seenStarts.add(obj.timestamp_start);
    seenEnds.add(obj.timestamp_end);

    return !(hasDuplicateStart || hasDuplicateEnd);
  });
};

export function sortByTimestampStart<
  T extends {
    timestamp_start: string;
  },
>(array: T[]): T[] {
  return [...array].sort(
    (a, b) =>
      timestampToSeconds(a.timestamp_start) -
      timestampToSeconds(b.timestamp_start),
  );
}

export function sortByTimestampEnd<
  T extends {
    timestamp_end: string;
  },
>(array: T[]): T[] {
  return [...array].sort(
    (a, b) =>
      timestampToSeconds(a.timestamp_end) - timestampToSeconds(b.timestamp_end),
  );
}

export function sortTranscriptData(
  data: TranscriptByParagraphsWithoutSentences[],
): TranscriptByParagraphsWithoutSentences[] {
  // First sort the main segments within each transcript block
  data.forEach((block) => {
    // Sort segments by timestamp_start
    block.segments = sortByTimestampStart(block.segments);

    // Sort words within each segment
    block.segments.forEach((segment) => {
      segment.words = sortByTimestampStart(segment.words || []);
    });

    // Sort the top-level words array
    if (block.words) {
      block.words = sortByTimestampStart(block.words);
    }
  });

  // Sort the main transcript blocks
  return sortByTimestampStart(data);
}

// helper functions for formatting data for version history
export const formatDataForParagraphAndSegments = (
  data: TranscriptByParagraphsWithoutSentences[],
) => {
  const formattedParagraphData = data.map((item) => {
    const words: TranscribeWord[] = (item.segments || []).flatMap((segment) =>
      (segment.words || []).filter(Boolean).map((word) => ({
        _id: word._id,
        timestamp_text: word.timestamp_text || word.word || '',
        timestamp_start: word.timestamp_start,
        timestamp_end: word.timestamp_end,
        speaker: word.speaker,
        version: word.version,
        confidence: word.confidence,
        word: word.word,
        word_segment_idx: word.word_segment_idx,
      })),
    );

    return {
      _id: item._id,
      timestamp_start: item.timestamp_start,
      timestamp_end: item.timestamp_end,
      version: item.version,
      timestamp_text: item.text || '',
      words,
    };
  });

  const formattedSegmentsData = data.flatMap((item) =>
    item.segments && item.segments.length > 0
      ? item.segments.map((segment) => ({
          _id: segment._id,
          timestamp_start: segment.timestamp_start,
          timestamp_end: segment.timestamp_end,
          timestamp_text: segment.timestamp_text,
          speaker: segment.speaker,
          version: segment.version,
          words: segment.words.map((word) => ({
            _id: word._id,
            timestamp_text: word.timestamp_text || word.word || '',
            timestamp_start: word.timestamp_start,
            timestamp_end: word.timestamp_end,
            speaker: word.speaker,
            version: word.version,
            confidence: word.confidence,
            word: word.word,
            word_segment_idx: word.word_segment_idx,
          })),
        }))
      : [],
  );

  return {
    paragraphs: formattedParagraphData,
    segments: formattedSegmentsData,
  };
};

export const formatDataForSentences = (
  data: TranscriptByParagraphsWithoutSentences[],
) => {
  const formattedSentencesData = data.map((item, index) => {
    const words: TranscribeWord[] = (item.words || [])
      .filter(Boolean)
      .map((word) => ({
        _id: word._id,
        timestamp_text: word.timestamp_text || word.word || '',
        timestamp_start: word.timestamp_start,
        timestamp_end: word.timestamp_end,
        speaker: word.speaker,
        version: word.version,
        confidence: word.confidence,
        word: word.word,
        word_segment_idx: word.word_segment_idx,
      }));

    return {
      _id: item._id,
      sentence_idx: index,
      idioms_available: item.idioms_available,
      timestamp_start: item.timestamp_start,
      timestamp_end: item.timestamp_end,
      version: item.version,
      sentence: item.text || '',
      words,
    };
  });

  return formattedSentencesData;
};

export const formatDataForTranslated = (
  data: TranscriptByParagraphsWithoutSentences[],
): {
  paragraphs: TranslatedData[];
  segments: TranslatedCloseCaption[];
} => {
  const paragraphs = data.map((item, index) => {
    return {
      _id: item._id,
      index_item: index,
      segments: item.segments || [],
      timestamp_start: item.timestamp_start,
      timestamp_end: item.timestamp_end,
      timestamp_text: item.text || '',
      timestamp_cpl: 0,
      timestamp_cpm: 0,
      timestamp_cps: 0,
      timestamp_wpm: 0,
      timestamp_wps: 0,
      transcription_segment: index,
      is_reprocess: false,
    } as TranslatedData;
  });

  const segments = data.flatMap((item) =>
    (item.segments || []).map((segment) => {
      return {
        _id: segment._id,
        timestamp_start: segment.timestamp_start,
        timestamp_end: segment.timestamp_end,
        timestamp_text: segment.timestamp_text,
        words: segment.words.map((word) => ({
          _id: word._id,
          timestamp_text: word.timestamp_text || word.word || '',
          timestamp_start: word.timestamp_start,
          timestamp_end: word.timestamp_end,
          speaker: word.speaker,
        })),
      } as TranslatedCloseCaption;
    }),
  );

  return {
    paragraphs,
    segments,
  };
};

export const populateWords = (paragraph_text: string) => {
  const words = paragraph_text.trim().split(/\s+/);

  return words.map((word) => {
    return {
      _id: ObjectID(new Date().getSeconds()).toHexString(),
      timestamp_text: word,
      timestamp_start: '',
      timestamp_end: '',
    };
  });
};

export const checkWordInTranscript = (data: any, word_id: string) => {
  let wordToUpdate = null;
  let itemToUpdate = null;
  let wordTimestamp = null;

  for (const item of data) {
    const word = item.words.find((w: any) => w._id === word_id);

    if (word) {
      wordToUpdate = word;
      itemToUpdate = item;
      wordTimestamp = word.timestamp_start;
      break;
    }
  }

  return { wordToUpdate, itemToUpdate, wordTimestamp };
};

export const updateWordInTranscript = (
  data: any,
  update_id: string,
  wordTimestamp: string,
  replaceQuery: string,
) => {
  const paragraphIndex = data.findIndex((item: any) => item._id === update_id);

  if (paragraphIndex !== -1) {
    data[paragraphIndex].words = data[paragraphIndex].words.map(
      (w: TranscribeWord) =>
        w.timestamp_start === wordTimestamp
          ? {
              ...w,
              timestamp_text: replaceQuery,
              word: replaceQuery,
            }
          : w,
    );

    data[paragraphIndex].timestamp_text = data[paragraphIndex].words
      .map((w: TranscribeWord) => w.timestamp_text)
      .join(' ');

    if (data[paragraphIndex].sentence) {
      data[paragraphIndex].sentence = data[paragraphIndex].words
        .map((w: TranscribeWord) => w.word || w.timestamp_text)
        .join(' ');
    }
  }

  return data;
};
// end of helper functions for transcript

/**
 * Get the clean inner text of a div element
 * @param parentRef - The ref object of the div element
 * @returns The clean inner text of the div element
 */
export const getCleanInnerText = (
  parentRef: React.RefObject<HTMLDivElement>,
) => {
  const original = parentRef?.current;
  if (!original)
    return {
      content: '',
      status: false,
    };

  const clone = original.cloneNode(true) as HTMLElement;

  // Remove multiple types of footnote elements
  clone.querySelectorAll('a').forEach((a) => {
    const text = a.textContent?.trim() || '';
    const href = a.getAttribute('href') || '';

    // Remove if only digits, has footnote styling, or links to footnotes
    if (
      /^\d+$/.test(text) ||
      a.classList.contains('bg-[#DFDFDF]') ||
      a.classList.contains('bg-[#e8f1ff]') ||
      href.includes('#footnote') ||
      href.includes('footnote')
    ) {
      a.remove();
    }
  });

  // Remove <sup> and <sub> tags with footnote numbers or styling
  clone.querySelectorAll('sup, sub').forEach((element) => {
    const text = element.textContent?.trim() || '';

    if (
      /^\d+$/.test(text) ||
      element.classList.contains('bg-[#e8f1ff]') ||
      element.classList.contains('bg-[#DFDFDF]') ||
      element.className.includes('footnote')
    ) {
      element.remove();
    }
  });

  // Remove div elements with footnote-related IDs or classes
  clone.querySelectorAll('div').forEach((div) => {
    const id = div.id || '';
    const className = div.className || '';

    if (
      id.includes('footnote-') ||
      id.includes('footnote') ||
      className.includes('footnote') ||
      /footnote/i.test(className)
    ) {
      div.remove();
    }
  });

  // Remove any element with data-footnote attributes
  clone.querySelectorAll('[data-footnote]').forEach((element) => {
    element.remove();
  });

  // Remove elements with specific footnote class patterns we identified
  clone
    .querySelectorAll('[class*="footnote"], .footnote')
    .forEach((element) => {
      element.remove();
    });

  return {
    content: clone.innerText,
    status: true,
  };
};

export const getLanguageISOCode = (
  languageText: string | undefined | null,
  fallbackIsoCode: string = 'en',
): string => {
  if (!languageText) {
    return fallbackIsoCode;
  }

  const foundLanguage = allLanguage.find(
    (lang) => lang.label.toLowerCase() === languageText.toLowerCase(),
  );

  return foundLanguage?.value || fallbackIsoCode;
};
