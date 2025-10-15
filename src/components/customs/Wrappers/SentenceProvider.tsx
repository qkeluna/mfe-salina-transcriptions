/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { useIdiomServices } from '@/dataServices/salina/idiomsService';
import useMissingTranscripts from '@/hooks/useMissingTranscripts';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
import { getVideoTranscriptSentencesIDB } from '@/lib/helpers/localforagehelper';
import { cn } from '@/lib/utils';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import {
  createContext,
  memo,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useSearchParams } from 'react-router-dom';
import LazyLoader from '../LazyLoader/LazyLoader';
import { useWebSocket } from './WebsocketProvider';

const SentenceContextProvider: any = createContext(null);

const SentenceProvider = ({ children }: any) => {
  const { socket } = useWebSocket();
  const [searchParams] = useSearchParams();
  const processIdFromParams = searchParams.get('processId');
  const { resetReactVirtualized } = useReactVirtualizeHelpers();
  const { getInfiniteSentences1 } = useIdiomServices();
  const { getMissingSentenceTranscripts } = useMissingTranscripts();
  const {
    setHasDataSentence,
    progressiveSentence,
    setSentenceActiveKey,
    sentencesDetails,
    setSentencesDetails,
    setIsReprocessCalled,
    setIsRefetchComplete,
  } = useIdiomsStore([
    'refetchApi',
    'setHasDataSentence',
    'progressiveSentence',
    'setSentenceActiveKey',
    'sentencesDetails',
    'setSentencesDetails',
    'setIsReprocessCalled',
    'setIsRefetchComplete',
  ]);

  const { hideTranslatedData, translationTargetLanguage } = useTranslatedStore([
    'hideTranslatedData',
    'translationTargetLanguage',
  ]);

  const { setPendingEdits, setIsSavingEdits, setIsTranscriptEditing } =
    transcribeStore([
      'setPendingEdits',
      'setIsSavingEdits',
      'setIsTranscriptEditing',
    ]);

  const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);

  const [shouldFetchFromAPI, setShouldFetchFromAPI] = useState(false);

  // const { mutateAsync: postTranscriptAnalyzer } =
  //   useMutation(transcriptAnalyzer);

  const {
    data: infiniteSentencesData,
    refetch: refetchSentenceApi,
    error: sentenceApiError,
    isLoading: isFirstLoad,
    fetchNextPage: fetchNextPageSentence,
    hasNextPage: isSentenceHasNextPage,
    isRefetching: isRefetchingSentences,
  } = getInfiniteSentences1({
    payload: {
      process_id: processIdFromParams!,
      page: 1,
    },
    enabled: shouldFetchFromAPI,
  });

  // const handlePostTranscriptAnalyzer = async () => {
  //   try {
  //     await postTranscriptAnalyzer({
  //       process_id: processIdFromParams!,
  //       type: 'idiom',
  //     });
  //   } catch (err) {
  //     console.error(err);
  //   }
  // };

  const sentencesMemo = useMemo(() => {
    if (
      !infiniteSentencesData ||
      infiniteSentencesData?.pages[0].data.length === 0
    ) {
      // setCallParagraph(false);
      return [];
    }

    const sentences = infiniteSentencesData.pages
      .flatMap((queryPage) => queryPage.data)
      .map((item, idx) => {
        return {
          sentence_idx: idx,
          _id: item._id,
          idioms: item.idioms || [],
          sentence: item.timestamp_text || '',
          timestamp_end: item.timestamp_end,
          timestamp_start: item.timestamp_start,
          words: item.words.map((word: any) => ({
            _id: word._id,
            timestamp_text: word.word || word.text || word.timestamp_text,
            timestamp_start: word.timestamp_start,
            timestamp_end: word.timestamp_end,
            speaker: word.speaker || '',
            version: word.version || 0,
            confidence: word.confidence,
          })),
          version: item.version,
          syncing_status: item.syncing_status,
          is_missing_transcript: item.is_missing_transcript,
          missing_transcript_duration: item.missing_transcript_duration,
          reprocess_status: item.reprocess_status,
          change_language_status: item.change_language_status,
        };
      });

    return sentences;
  }, [infiniteSentencesData]);

  const contextValue = useMemo(
    () => ({
      sentencesDetails,
      refetchSentenceApi,
      sentenceApiError,
      isFirstLoad,
      language: 'English',
    }),
    [sentencesMemo, infiniteSentencesData, sentencesDetails],
  );

  // Check IndexedDB first on component mount to avoid multiple API calls
  useEffect(() => {
    const loadSentencesFromIDB = async () => {
      if (!processIdFromParams) return;

      try {
        const sentencesIDB =
          await getVideoTranscriptSentencesIDB(processIdFromParams);
        if (sentencesIDB?.data && sentencesIDB.data.length > 0) {
          setSentencesDetails(sentencesIDB.data);
          setHasDataSentence(true);
          setShouldFetchFromAPI(false);
          setIsRefetchComplete(true);
        } else {
          setShouldFetchFromAPI(true);
          setIsRefetchComplete(false);
        }
      } catch (error) {
        setShouldFetchFromAPI(true);
        setIsRefetchComplete(false);
      }
    };

    loadSentencesFromIDB();
  }, [processIdFromParams]);

  useEffect(() => {
    socket.on('fos_status', (data: string) => {
      const parseData = JSON.parse(data);

      if (parseData.status === 'done') {
        refetchSentenceApi();
        setIsReprocessCalled(false);
      }
    });
  }, []);

  useEffect(() => {
    if (sentencesMemo && sentencesMemo.length > 0) {
      setHasDataSentence(true);
      setSentencesDetails(sentencesMemo);
    }

    if (isSentenceHasNextPage) {
      setIsRefetchComplete(false);
      fetchNextPageSentence();
    } else if (
      sentencesMemo &&
      sentencesMemo.length > 0 &&
      processIdFromParams &&
      shouldFetchFromAPI
    ) {
      setIsRefetchComplete(true);
      getMissingSentenceTranscripts(processIdFromParams);
    }

    resetReactVirtualized();
  }, [infiniteSentencesData, shouldFetchFromAPI]);

  useEffect(() => {
    const item = sentencesDetails.find(({ timestamp_end, timestamp_start }) =>
      isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
    );

    setSentenceActiveKey(item?.timestamp_start || '');
  }, [videoCurrentTime]);

  useEffect(() => {
    const handleRefetchSentences = async () => {
      await refetchSentenceApi();

      if (!isRefetchingSentences) {
        setPendingEdits({});
        setIsSavingEdits(false);
        setIsTranscriptEditing(false);
      }
    };

    document.addEventListener('refetch-sentences', handleRefetchSentences);

    return () => {
      document.removeEventListener('refetch-sentences', handleRefetchSentences);
    };
  }, [refetchSentenceApi]);

  if (sentenceApiError && !isFirstLoad) {
    const { dismiss } = toast({
      variant: 'destructive',
      title: 'Something went wrong',
      description: 'Error fetching sentences',
      action: (
        <Button
          variant="outline"
          onClick={() => {
            refetchSentenceApi();
            dismiss(); // Dismiss manually
          }}
        >
          Retry
        </Button>
      ),
      duration: 3000,
    });

    return <div className="text-center text-red-500" />;
  }

  return (
    <SentenceContextProvider.Provider value={contextValue}>
      {/* sentencesMemo.length !== 0 && sentencesMemo[0].idioms === undefined */}
      {sentencesDetails.length === 0 ? (
        <div
          className={cn(
            'h-full',
            translationTargetLanguage.label &&
              !hideTranslatedData &&
              'grid grid-cols-2',
          )}
        >
          <div className="scrollbar h-full">
            {progressiveSentence.map((sentence, idx) => {
              return (
                <div
                  className={cn(
                    'flex items-start gap-2 px-[10rem] pb-[2rem] pt-[1rem]',
                    translationTargetLanguage.label &&
                      !hideTranslatedData &&
                      'px-[1rem]',
                  )}
                >
                  <div
                    className={cn(
                      'flex items-center gap-2 bg-red-500/0 text-text-paragraph',
                    )}
                  >
                    <p className="tabular-nums">
                      {(idx + 1).toString().padStart(3, '0')}
                    </p>
                    <Icon.ArrowLeftTriangle className="w-3 flex-shrink-0" />
                  </div>

                  <p className="text-[15px] text-text-paragraph">{sentence}</p>
                </div>
              );
            })}
            <LazyLoader parentClassName="bg-transparent" />
          </div>

          {translationTargetLanguage.label && !hideTranslatedData && (
            <div className="bg-background-translated">
              <LazyLoader parentClassName="bg-transparent" />
            </div>
          )}
        </div>
      ) : (
        children
      )}
    </SentenceContextProvider.Provider>
  );
};

export default memo(SentenceProvider);

export const useSentenceProvider = () => {
  const context = useContext(SentenceContextProvider);
  if (!context) {
    throw new Error('useSentenceProvider must be used inside SentenceProvider');
  }
  return context;
};
