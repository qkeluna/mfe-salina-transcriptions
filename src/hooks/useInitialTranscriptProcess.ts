import { useCallback } from 'react';
import {
  IProgressiveTranscription,
  ISegments,
  useVideoStore,
} from '@/zustand/stores/videoStore';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { parseInitialTranscript } from '@/lib/helpers/parseTranscript';
import {
  getVideoSummaryIDB,
  getVideoTranscriptIDB,
  persistVideoSummaryIDB,
  persistVideoTranscriptIDB,
} from '@/lib/helpers/localforagehelper';

interface UseInitialTranscriptProcessProps {
  id: string | null;
  setisTranscriptPaginationCalled: (value: boolean) => void;
}

/**
 * Manages the initial transcript process for a video.
 *
 * This hook fetches the transcript data from a service, handles pagination,
 * and updates the state of the video store with the fetched data.
 *
 * @param {string | null} params.id - The ID of the video process.
 * @param {Function} params.setisTranscriptPaginationCalled - Function to set the pagination state.
 * @returns {Object} - An object containing the function to get the initial transcript process.
 */
export const useInitialTranscriptProcess = ({
  id,
  setisTranscriptPaginationCalled,
}: UseInitialTranscriptProcessProps) => {
  const { getTranscript } = syncTranscript();

  const {
    setStatus,
    currentTranscriptPage,
    cachedTranscriptions,
    setcachedTranscriptions,
    setcurrentTranscriptPage,
    settotalTranscriptPages,
    setTranscription,
  } = useVideoStore([
    'setStatus',
    'currentTranscriptPage',
    'cachedTranscriptions',
    'setcachedTranscriptions',
    'setcurrentTranscriptPage',
    'settotalTranscriptPages',
    'setTranscription',
  ]);

  const getInitialTranscriptProcess = useCallback(
    async (page: number) => {
      const getInitialTranscript = (await getTranscript({
        process_id: id || '',
        include_fields: ['description', 'process_status'],
        page,
        timestamp_min_range: 2,
      })) as {
        transcribe_timestamps: ISegments[];
        description?: string;
        pagination: {
          page: number;
          timestamp_min_range: number;
          total_number_of_page: number;
        };
        process_status: string;
      };

      setisTranscriptPaginationCalled(true);
      settotalTranscriptPages(
        getInitialTranscript.pagination.total_number_of_page,
      );

      if (
        page < getInitialTranscript.pagination.total_number_of_page ||
        page === getInitialTranscript.pagination.total_number_of_page
      ) {
        if (
          Object.keys(cachedTranscriptions).includes(
            getInitialTranscript.pagination.total_number_of_page.toString(),
          )
        ) {
          setcurrentTranscriptPage(
            getInitialTranscript.pagination.total_number_of_page,
          );
        } else {
          setcurrentTranscriptPage(getInitialTranscript.pagination.page);
        }
      }

      if (getInitialTranscript.process_status === 'done') {
        setStatus('complete');
      }

      if (getInitialTranscript.transcribe_timestamps.length > 0) {
        const parsedInitial = parseInitialTranscript(
          getInitialTranscript.transcribe_timestamps as ISegments[],
        );
        const currentTranscription = cachedTranscriptions;
        currentTranscription[page] = parsedInitial;

        getVideoTranscriptIDB(id || '').then((value) => {
          if (value && value?.isComplete) return;
          setcachedTranscriptions(currentTranscription);
          setTranscription(
            Object.values(
              currentTranscription,
            ).flat() as IProgressiveTranscription[],
          );
          setTimeout(() => {
            getInitialTranscriptProcess(
              getInitialTranscript.pagination.page + 1,
            );
          }, 1500);
        });

        if (
          getInitialTranscript.pagination.page ===
          getInitialTranscript.pagination.total_number_of_page
        ) {
          persistVideoTranscriptIDB(
            id || '',
            true,
            getInitialTranscript.pagination.page,
            Object.values(currentTranscription).flat() as any[],
          );
        }
      }

      if (getInitialTranscript.description) {
        getVideoSummaryIDB(id || '').then((value) => {
          if (!value || value === '') {
            if (getInitialTranscript.description) {
              persistVideoSummaryIDB(
                id || '',
                getInitialTranscript.description,
              );
            }
          }
        });
      }
    },
    [cachedTranscriptions, currentTranscriptPage],
  );

  return { getInitialTranscriptProcess };
};
