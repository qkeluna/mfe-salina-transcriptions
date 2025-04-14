/* eslint-disable no-underscore-dangle */
import Button from '@/components/ui/button';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import {
  persistVideoTranscriptCloseCaptionIDB,
  persistVideoTranscriptParagraphsIDB,
  persistVideoTranscriptSentencesIDB,
  persistVideoTranslationIDB,
} from '@/lib/helpers/localforagehelper';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useQueryClient } from 'react-query';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import versionHistory from '@/dataServices/salina/new-workflow/versionHistory';
import { TRANSLATION_SERVICE } from '@/lib/constants';
import { useTranslatedStore } from '@/zustand/stores';
import {
  formatDataForParagraphAndSegments,
  formatDataForSentences,
  formatDataForTranslated,
} from '@/lib/helpers/stringHelpers';
import Heading from '../../Typography/Heading';

const RestoreVersionModal = ({
  version,
  state,
}: {
  version: number;
  state: string;
}) => {
  const { modalConfig, closeModal } = useMainStore([
    'modalConfig',
    'closeModal',
  ]);
  const {
    getInfiniteVersionHistoryParagraphs,
    getInfiniteVersionHistorySentences,
    getInfiniteVersionHistoryTranslatedParagraphs,
  } = versionHistory();
  const { setTranscriptByParagraphs } = transcriptionStore([
    'setTranscriptByParagraphs',
  ]);
  const { setCloseCaptionDetails } = transcribeStore([
    'setCloseCaptionDetails',
  ]);
  const { setSentencesDetails } = useIdiomsStore(['setSentencesDetails']);
  const {
    isWordCountMatch,
    setShowTranslatedData,
    setShowTranslatedCloseCaption,
  } = useTranslatedStore([
    'isWordCountMatch',
    'setShowTranslatedData',
    'setShowTranslatedCloseCaption',
  ]);

  const { resetReactVirtualized } = useReactVirtualizeHelpers();
  const queryClient = useQueryClient();

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const translationLanguage = searchParams.get('translationLanguage');
  const translationService = searchParams.get('translationService');

  const [shouldFetch, setShouldFetch] = useState(false);
  const [fetchParagraphsComplete, setFetchParagraphsComplete] = useState(false);
  const [fetchSentencesComplete, setFetchSentencesComplete] = useState(false);
  const [
    fetchTranslatedParagraphsComplete,
    setFetchTranslatedParagraphsComplete,
  ] = useState(false);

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
    enabled: !!processId && shouldFetch && state === 'original',
    queryKeyVersion: version,
  });

  const {
    data: versionHistoryTranslatedParagraphs,
    fetchNextPage: fetchNextPageTranslatedParagraphs,
    hasNextPage: hasNextPageTranslatedParagraphs,
    isFetching: isFetchingTranslatedParagraphs,
    isLoading: isLoadingTranslatedParagraphs,
  } = getInfiniteVersionHistoryTranslatedParagraphs({
    payload: {
      process_id: processId || '',
      version,
      limit: 10,
      page: 1,
      language: translationLanguage || '',
      model_used: `${isWordCountMatch ? TRANSLATION_SERVICE.O1MINI : TRANSLATION_SERVICE.GPT4O}`,
    },
    enabled: !!processId && shouldFetch && state === 'translated',
  });

  const {
    data: versionHistorySentences,
    fetchNextPage: fetchNextPageSentences,
    hasNextPage: hasNextPageSentences,
    isFetching: isFetchingSentences,
    isLoading: isLoadingSentences,
  } = getInfiniteVersionHistorySentences({
    payload: { process_id: processId || '', version, limit: 10, page: 1 },
    enabled: !!processId && shouldFetch && state === 'original',
    queryKeyVersion: version,
  });

  // handles fetching and formatting of data for original paragraphs and close captions
  useEffect(() => {
    if (!shouldFetch || !versionHistoryParagraphs) return;

    try {
      const rawData = versionHistoryParagraphs.pages.flatMap(
        (queryPage) => queryPage.data,
      );

      if (!rawData || rawData.length === 0) return;

      const { paragraphs, segments } =
        formatDataForParagraphAndSegments(rawData);
      setTranscriptByParagraphs(paragraphs);
      setCloseCaptionDetails(segments);

      const currentPage = versionHistoryParagraphs.pages
        .map((page) => page.pagination?.page)
        .at(-1);

      const totalPage =
        versionHistoryParagraphs.pages[0].pagination?.total_pages;

      if (currentPage && Number(currentPage!) === totalPage) {
        persistVideoTranscriptParagraphsIDB(processId!, true, 0, paragraphs);
        persistVideoTranscriptCloseCaptionIDB(processId!, true, 0, segments);
        setFetchParagraphsComplete(true);
        return;
      }

      if (hasNextPage) {
        fetchNextPage();
      }
    } catch (error) {
      console.error(error);
      setFetchParagraphsComplete(true);
      closeModal(modalConfig);
    }
  }, [versionHistoryParagraphs, shouldFetch]);

  // handles fetching and formatting of data for original sentences
  useEffect(() => {
    if (!shouldFetch || !versionHistorySentences) return;

    try {
      queryClient.invalidateQueries({
        queryKey: ['transcript-sentences-v1'],
      });

      const rawData = versionHistorySentences.pages.flatMap(
        (queryPage) => queryPage.data,
      );

      if (!rawData || rawData.length === 0) return;

      const formattedData = formatDataForSentences(rawData);
      setSentencesDetails(formattedData);

      const currentPage = versionHistorySentences.pages
        .map((page) => page.pagination?.page)
        .at(-1);

      const totalPage =
        versionHistorySentences.pages[0].pagination?.total_pages;

      if (currentPage && Number(currentPage!) === totalPage) {
        persistVideoTranscriptSentencesIDB(processId!, true, 0, formattedData);
        setFetchSentencesComplete(true);
        resetReactVirtualized();
        return;
      }

      if (hasNextPageSentences) {
        fetchNextPageSentences();
      }
    } catch (error) {
      console.error(error);
      setFetchSentencesComplete(true);
      closeModal(modalConfig);
    }
  }, [versionHistorySentences, shouldFetch]);

  // handles fetching and formatting of data for translated paragraphs and close captions
  useEffect(() => {
    if (!shouldFetch || !versionHistoryTranslatedParagraphs) return;

    try {
      const rawData = versionHistoryTranslatedParagraphs.pages.flatMap(
        (queryPage) => queryPage.data,
      );

      if (!rawData || rawData.length === 0) return;

      const { paragraphs, segments } = formatDataForTranslated(rawData);
      setShowTranslatedData(paragraphs);
      setShowTranslatedCloseCaption(segments);

      const currentPage = versionHistoryTranslatedParagraphs.pages
        .map((page) => page.pagination?.page)
        .at(-1);

      const totalPage =
        versionHistoryTranslatedParagraphs.pages[0].pagination?.total_pages;

      if (currentPage && Number(currentPage!) === totalPage) {
        persistVideoTranslationIDB(
          processId!,
          `${translationService}-${isWordCountMatch ? TRANSLATION_SERVICE.O1MINI : TRANSLATION_SERVICE.GPT4O}`,
          translationLanguage || '',
          paragraphs,
        );
        persistVideoTranslationIDB(
          processId!,
          `${translationService}-${isWordCountMatch ? TRANSLATION_SERVICE.O1MINI : TRANSLATION_SERVICE.GPT4O}`,
          translationLanguage || '',
          segments,
          'close_caption',
        );
        setFetchTranslatedParagraphsComplete(true);
        return;
      }

      if (hasNextPageTranslatedParagraphs) {
        fetchNextPageTranslatedParagraphs();
      }
    } catch (error) {
      console.error(error);
      setFetchTranslatedParagraphsComplete(true);
      closeModal(modalConfig);
    }
  }, [versionHistoryTranslatedParagraphs, shouldFetch]);

  useEffect(() => {
    if (
      state === 'original' &&
      fetchParagraphsComplete &&
      fetchSentencesComplete
    ) {
      setShouldFetch(false);
      setFetchParagraphsComplete(false);
      setFetchSentencesComplete(false);
      closeModal(modalConfig);
    } else if (state === 'translated' && fetchTranslatedParagraphsComplete) {
      setShouldFetch(false);
      setFetchTranslatedParagraphsComplete(false);
      closeModal(modalConfig);
    }
  }, [
    fetchParagraphsComplete,
    fetchSentencesComplete,
    fetchTranslatedParagraphsComplete,
    state,
  ]);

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
          loading={
            isFetching ||
            isLoading ||
            isFetchingSentences ||
            isLoadingSentences ||
            isFetchingTranslatedParagraphs ||
            isLoadingTranslatedParagraphs
          }
          disabled={
            isFetching ||
            isLoading ||
            isFetchingSentences ||
            isLoadingSentences ||
            isFetchingTranslatedParagraphs ||
            isLoadingTranslatedParagraphs
          }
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
