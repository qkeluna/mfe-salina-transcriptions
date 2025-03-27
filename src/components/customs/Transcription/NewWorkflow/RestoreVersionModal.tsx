/* eslint-disable no-underscore-dangle */
import Button from '@/components/ui/button';
import { useMainStore } from '@/zustand/stores/mainStore';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { TranscribeWord } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import {
  persistVideoTranscriptCloseCaptionIDB,
  persistVideoTranscriptParagraphsIDB,
} from '@/lib/helpers/localforagehelper';
import Heading from '../../Typography/Heading';

const RestoreVersionModal = ({ version }: { version: number }) => {
  const { modalConfig, closeModal } = useMainStore([
    'modalConfig',
    'closeModal',
  ]);
  const { getInfiniteVersionHistoryParagraphs } = syncTranscript();
  const { setTranscriptByParagraphs } = transcriptionStore([
    'setTranscriptByParagraphs',
  ]);
  const { setCloseCaptionDetails } = transcribeStore([
    'setCloseCaptionDetails',
  ]);

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');

  const [shouldFetch, setShouldFetch] = useState(false);
  const [fetchComplete, setFetchComplete] = useState(false);

  const {
    data: versionHistoryParagraphs,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isLoading,
  } = getInfiniteVersionHistoryParagraphs({
    payload: {
      process_id: processId || '',
      version,
      limit: 10,
      page: 1,
    },
    enabled: !!processId && shouldFetch,
    queryKeyVersion: version,
  });

  useEffect(() => {
    if (!shouldFetch || !versionHistoryParagraphs) return;

    try {
      const rawData = versionHistoryParagraphs.pages.flatMap(
        (queryPage) => queryPage.data,
      );

      if (!rawData || rawData.length === 0) return;

      const formattedData = rawData.map((item) => {
        const words: TranscribeWord[] = (item.segments || []).flatMap(
          (segment) =>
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
          version,
          timestamp_text: item.text || '',
          words,
        };
      });

      const closeCaptionData = rawData.flatMap((item) =>
        item.segments && item.segments.length > 0
          ? item.segments.map((segment) => ({
              _id: segment._id,
              timestamp_start: segment.timestamp_start,
              timestamp_end: segment.timestamp_end,
              timestamp_text: segment.timestamp_text,
              speaker: segment.speaker,
              version,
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

      setTranscriptByParagraphs(formattedData);
      setCloseCaptionDetails(closeCaptionData);
      // add sentence here

      const currentPage = versionHistoryParagraphs.pages
        .map((page) => page.pagination?.page)
        .at(-1);

      const totalPage =
        versionHistoryParagraphs.pages[0].pagination?.total_pages;

      if (currentPage && Number(currentPage!) === totalPage) {
        persistVideoTranscriptParagraphsIDB(processId!, true, 0, formattedData);
        persistVideoTranscriptCloseCaptionIDB(
          processId!,
          true,
          0,
          closeCaptionData,
        );
        // console.log('currentPage', currentPage);
        // console.log('totalPage', totalPage);
        setFetchComplete(true);
        closeModal(modalConfig);
        return;
      }

      if (hasNextPage) {
        fetchNextPage();
      }
    } catch (error) {
      console.error(error);
      setFetchComplete(true);
    }
  }, [versionHistoryParagraphs, shouldFetch]);

  useEffect(() => {
    return () => {
      if (fetchComplete) {
        setShouldFetch(false);
      }
    };
  }, [fetchComplete]);

  return (
    <div className="flex flex-col gap-5">
      <Heading level={6} className="font-semibold">
        Warning
      </Heading>

      <p className="text-text-paragraph text-sm">
        Restoring this version will replace all previous versions. Are you sure
        you want to proceed?
      </p>

      <div className="flex items-center justify-end gap-2">
        <Button
          id="cancel-button-alert"
          variant="outline"
          onClick={() => {
            closeModal(modalConfig);
          }}
        >
          Cancel
        </Button>
        <Button
          id="proceed-button-alert"
          variant="default"
          loading={isFetching || isLoading}
          disabled={isFetching || isLoading}
          onClick={() => {
            setShouldFetch(true);
          }}
        >
          Proceed
        </Button>
      </div>
    </div>
  );
};

export default RestoreVersionModal;
