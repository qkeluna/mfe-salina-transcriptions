import { ISegments, TranscriptionType } from '@/zustand/stores/videoStore';

export const adjustAndCombineSegments = (data: TranscriptionType[]) => {
  const globalSegmentIdx = 0;

  return data.map((item) => {
    const combinedText = item.segments.map((s) => s.timestamp_text).join(' ');
    const timestampStart = item.segments[0]?.timestamp_start || '';
    const timestampEnd = item.segments.at(-1)?.timestamp_end || '';

    return {
      ...item,
      timestamp_text: combinedText, // Merged text from all segments
      timestamp_start: timestampStart, // Start from first segment
      timestamp_end: timestampEnd, // End from last segment
      segments: item.segments.map((segment: any) => ({
        ...segment,
        segment_idx: globalSegmentIdx + 1, // Ensure incremental indexing
      })),
    };
  });
};

export const mergeSegments = (segments: ISegments[]) => {
  return Object.values(
    segments.reduce<
      Record<
        number,
        {
          timestamp_text: string;
          segments: ISegments[];
          language_code: string;
          timestamp_start: string;
          timestamp_end: string;
        }
      >
    >((acc, segment) => {
      const key = segment.transcription_segment;
      if (!acc[key!]) {
        acc[key!] = {
          timestamp_text: segment.timestamp_text,
          segments: [segment],
          language_code: segment.language_code || '',
          timestamp_start: segments[0].timestamp_start,
          timestamp_end: segments.at(-1)?.timestamp_end || '',
        };
      } else {
        acc[key!].timestamp_text += ` ${segment.timestamp_text}`;
        acc[key!].segments.push(segment);
      }
      return acc;
    }, {}),
  );
};
