/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { useIdiomServices } from '@/dataServices/salina/idiomsService';
import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
import { cn } from '@/lib/utils';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { createContext, memo, useContext, useEffect, useMemo } from 'react';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import LazyLoader from '../LazyLoader/LazyLoader';
import { useWebSocket } from './WebsocketProvider';

const SentenceContextProvider: any = createContext(null);

const SentenceProvider = ({ children }: any) => {
  const { socket } = useWebSocket();
  const [searchParams] = useSearchParams();
  const translationLanguageFromParams = searchParams.get('translationLanguage');
  const processIdFromParams = searchParams.get('processId');
  const { resetReactVirtualized } = useReactVirtualizeHelpers();
  const { transcriptAnalyzer, getInfiniteSentences1 } = useIdiomServices();
  const {
    setHasDataSentence,
    progressiveSentence,
    setSentenceActiveKey,
    sentencesDetails,
    setSentencesDetails,
  } = useIdiomsStore([
    'refetchApi',
    'setHasDataSentence',
    'progressiveSentence',
    'setSentenceActiveKey',
    'sentencesDetails',
    'setSentencesDetails',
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

  const { mutateAsync: postTranscriptAnalyzer } =
    useMutation(transcriptAnalyzer);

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
    // enabled: sentencesDetails.length === 0 && callSentences,
    enabled: true,
  });

  const handlePostTranscriptAnalyzer = async () => {
    try {
      await postTranscriptAnalyzer({
        process_id: processIdFromParams!,
        type: 'idiom',
      });
    } catch (err) {
      console.error(err);
    }
  };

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

  useEffect(() => {
    console.log(
      'processIdFromParams',
      processIdFromParams,
      translationLanguageFromParams,
    );

    socket.on('Status', (data: string) => {
      const parseData = JSON.parse(data);

      if (parseData.status === 'sentence complete - fixed') {
        handlePostTranscriptAnalyzer();
        refetchSentenceApi();
      }

      if (
        parseData.status === 'idiom extraction complete' ||
        parseData.status === 'sentence complete - fixing'
      ) {
        console.log('refetching sentences');
        refetchSentenceApi();
      }
    });

    return () => {
      socket.off('Status'); // Clean up the socket listener
    };
  }, []);

  useEffect(() => {
    if (sentencesMemo && sentencesMemo.length > 0) {
      setHasDataSentence(true);
      setSentencesDetails(sentencesMemo);
    }

    if (isSentenceHasNextPage) {
      fetchNextPageSentence();
    }

    resetReactVirtualized();
  }, [infiniteSentencesData]);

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
    return <div className="text-center text-red-500">Fetching error</div>;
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
          <div className="h-full scrollbar">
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
