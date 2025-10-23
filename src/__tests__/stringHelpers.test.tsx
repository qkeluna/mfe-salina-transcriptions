/* eslint-disable no-underscore-dangle */
import {
  checkWordInTranscript,
  convertSecondsToTimestamp,
  decompressBase64,
  fileTypeChecker,
  getHostname,
  populateWords,
  removeDuplicateObjectBaseOnTimestamp,
  sortByTimestampStart,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import Pako from 'pako';
import { describe, expect, it } from 'vitest';

describe('hostUrlName', () => {
  it("returns the 'youtube' when passing a youtube URL", () => {
    expect(
      getHostname('https://www.youtube.com/watch?v=7f-71kYhK00&t=14s'),
    ).toBe('youtube');
  });
});

describe('convertTimestampToSeconds', () => {
  it("returns the number '23.841' when passing a valid '00:00:23.841'", () => {
    expect(timestampToSeconds('00:00:23.841')).toBe(23.841);
  });

  it("returns the number '0' when passing a invalid timestamp '00:00:23.841' valid format -> 00:00:00.000", () => {
    expect(timestampToSeconds('00:213:12.0')).toBe(0);
  });
});

describe('convertSecondsToTimestamp', () => {
  it('should return 00:01:00.000 when passing a 60 sec number', () => {
    expect(convertSecondsToTimestamp(60)).toBe('00:01:00.000');
  });

  it("should return 'cannot convert string value' when passing a string parameter'", () => {
    // @ts-ignore
    expect(convertSecondsToTimestamp('60')).toBe('cannot convert string value');
  });
});

describe('documentTypeChecker', () => {
  it('return true when passing only supported documents by the app', () => {
    expect(
      fileTypeChecker('Sprint Planning March 25 - April 24, 2024 aev1.pdf'),
    ).toBe(true);
  });

  // comment out for now because we don't support doc files anymore
  // it('return false when passing only supported documents by the app', () => {
  //   expect(
  //     fileTypeChecker('Sprint Planning March 25 - April 24, 2024 aev1.doc'),
  //   ).toBe(false);
  // });
});

// Unit tests using vitest
describe('decompressBase64', () => {
  it('should decompress valid base64 gzip data', () => {
    // Create a test object
    const testObj = { key: 'value' };
    // Convert to JSON string
    const jsonStr = JSON.stringify(testObj);
    // Compress using Pako
    const compressed = Pako.gzip(jsonStr);
    // Convert to base64
    const base64 = btoa(String.fromCharCode(...compressed));

    const result = decompressBase64(base64);
    expect(result).toEqual(testObj);
  });

  it('should return empty string for invalid base64 input', () => {
    const result = decompressBase64('invalid_base64');
    expect(result).toBe('');
  });

  it('should return empty string for non-gzip data', () => {
    const nonGzipData = btoa('plain text');
    const result = decompressBase64(nonGzipData);
    expect(result).toBe('');
  });

  it('should return empty string for invalid JSON after decompression', () => {
    // Compress invalid JSON
    const compressed = Pako.gzip('invalid json');
    const base64 = btoa(String.fromCharCode(...compressed));

    const result = decompressBase64(base64);
    expect(result).toBe('');
  });
});

describe('removeDuplicateObjectBaseOnTimestamp', () => {
  it('should remove objects with duplicate timestamps', () => {
    const testData = [
      { timestamp_start: '00:00:01.000', timestamp_end: '00:00:02.000' },
      { timestamp_start: '00:00:01.000', timestamp_end: '00:00:03.000' },
      { timestamp_start: '00:00:02.000', timestamp_end: '00:00:03.000' },
      { timestamp_start: '00:00:03.000', timestamp_end: '00:00:03.000' },
    ];

    const result = removeDuplicateObjectBaseOnTimestamp(testData);
    expect(result).toEqual([
      { timestamp_start: '00:00:01.000', timestamp_end: '00:00:02.000' },
    ]);
  });

  it('should return empty array for empty input', () => {
    const result = removeDuplicateObjectBaseOnTimestamp([]);
    expect(result).toEqual([]);
  });
});

describe('sortByTimestampStart', () => {
  it('should sort objects by timestamp_start', () => {
    const testData = [
      { timestamp_start: '00:00:03.000' },
      { timestamp_start: '00:00:01.000' },
      { timestamp_start: '00:00:02.000' },
    ];

    const result = sortByTimestampStart(testData);
    expect(result).toEqual([
      { timestamp_start: '00:00:01.000' },
      { timestamp_start: '00:00:02.000' },
      { timestamp_start: '00:00:03.000' },
    ]);
  });

  it('should return empty array for empty input', () => {
    const result = sortByTimestampStart([]);
    expect(result).toEqual([]);
  });
});

describe('checkWordInTranscript', () => {
  const mockData = [
    {
      _id: '1',
      words: [
        { _id: 'word1', timestamp_start: '00:00:01', timestamp_text: 'Hello' },
        { _id: 'word2', timestamp_start: '00:00:02', timestamp_text: 'World' },
      ],
    },
    {
      _id: '2',
      words: [
        { _id: 'word3', timestamp_start: '00:00:03', timestamp_text: 'Foo' },
        { _id: 'word4', timestamp_start: '00:00:04', timestamp_text: 'Bar' },
      ],
    },
  ];

  it('should find and return the correct word and item', () => {
    const result = checkWordInTranscript(mockData, 'word3');
    expect(result.wordToUpdate).toEqual({
      _id: 'word3',
      timestamp_start: '00:00:03',
      timestamp_text: 'Foo',
    });
    expect(result.itemToUpdate?._id).toBe('2');
    expect(result.wordTimestamp).toBe('00:00:03');
  });

  it('should return null values when word is not found', () => {
    const result = checkWordInTranscript(mockData, 'nonexistent');
    expect(result.wordToUpdate).toBeNull();
    expect(result.itemToUpdate).toBeNull();
    expect(result.wordTimestamp).toBeNull();
  });

  it('should handle empty data array', () => {
    const result = checkWordInTranscript([], 'word1');
    expect(result.wordToUpdate).toBeNull();
    expect(result.itemToUpdate).toBeNull();
    expect(result.wordTimestamp).toBeNull();
  });
});

describe('populateWords', () => {
  it('should split paragraph text into words with correct structure', () => {
    const paragraph = 'This is a test paragraph';
    const result = populateWords(paragraph);

    expect(result).toHaveLength(5);
    expect(result[0]).toEqual({
      _id: expect.any(String),
      timestamp_text: 'This',
      timestamp_start: '',
      timestamp_end: '',
    });
    expect(result[4]).toEqual({
      _id: expect.any(String),
      timestamp_text: 'paragraph',
      timestamp_start: '',
      timestamp_end: '',
    });
  });

  it('should handle multiple spaces between words', () => {
    const paragraph = 'This  is   a    test';
    const result = populateWords(paragraph);

    expect(result).toHaveLength(4);
    expect(result.map((w) => w.timestamp_text)).toEqual([
      'This',
      'is',
      'a',
      'test',
    ]);
  });

  it('should trim leading and trailing spaces', () => {
    const paragraph = '  Test string  ';
    const result = populateWords(paragraph);

    expect(result).toHaveLength(2);
    expect(result.map((w) => w.timestamp_text)).toEqual(['Test', 'string']);
  });
});
