import {
  convertSecondsToTimestamp,
  fileTypeChecker,
  getHostname,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { it, describe, expect } from 'vitest';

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

  it('return false when passing only supported documents by the app', () => {
    expect(
      fileTypeChecker('Sprint Planning March 25 - April 24, 2024 aev1.doc'),
    ).toBe(false);
  });
});
