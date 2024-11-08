import { ArrowLeftTriangle } from '@/assets/icons';
import { useIdiomServices } from '@/dataServices/salina/idiomsService';
import { cn } from '@/lib/utils';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { createContext, useContext, useEffect, useMemo } from 'react';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
import LazyLoader from '../LazyLoader/LazyLoader';
import { useWebSocket } from './WebsocketProvider';

const SentenceContextProvider: any = createContext(null);

const SentenceProvider = ({ children }: any) => {
  const { socket } = useWebSocket();
  const [searchParams] = useSearchParams();
  const translationLanguageFromParams = searchParams.get('translationLanguage');
  const processIdFromParams = searchParams.get('processId');

  const { transcriptAnalyzer, getSentenceQueryData } = useIdiomServices();
  const { setHasDataSentence, progressiveSentence, setSentenceActiveKey } =
    useIdiomsStore([
      'refetchApi',
      'setHasDataSentence',
      'progressiveSentence',
      'setSentenceActiveKey',
    ]);

  const { hideTranslatedData, translationTargetLanguage } = useTranslatedStore([
    'hideTranslatedData',
    'translationTargetLanguage',
  ]);

  const { videoCurrentTime, videoDuration } = videoPlayerStore([
    'videoCurrentTime',
    'videoDuration',
  ]);

  const { mutateAsync: postTranscriptAnalyzer } =
    useMutation(transcriptAnalyzer);

  const secondsToMinutes = (seconds: number) => {
    return Math.floor(seconds / 60);
  };

  const {
    response: IdiomsResponse,
    refetch: refetchSentenceApi,
    error: sentenceApiError,
    isLoading: isFirstLoad,
  } = getSentenceQueryData({
    queryKey: ['idiom_sentence', `${secondsToMinutes(videoDuration) + 1}`],
    payload: {
      process_id: processIdFromParams!,
      current_timestamp: '00:00:00.000',
      timestamp_min_range: secondsToMinutes(videoDuration) + 1,
    },
    enabled: true,
    // refetchInterval: refetchApi || (!websocketIsConnected && 1000),
    refetchInterval: false,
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
    return IdiomsResponse?.data.transcribe_timestamps.map((item) => {
      return item;
    });
  }, [IdiomsResponse]);

  const contextValue = useMemo(
    () => ({
      sentencesMemo,
      refetchSentenceApi,
      sentenceApiError,
      isFirstLoad,
      language: IdiomsResponse?.data.language,
    }),
    [sentencesMemo, IdiomsResponse],
  );

  useEffect(() => {
    socket.on('Status', (data: string) => {
      const parseData = JSON.parse(data);

      if (parseData.status === 'sentence complete - fixed') {
        handlePostTranscriptAnalyzer();
        refetchSentenceApi();
      }

      // if (parseData.status === 'regenerated') {
      //   showTranslatedSentences({
      //     target_translation_iso_code: translationLanguageFromParams!,
      //   });
      // }

      if (
        parseData.status === 'idiom extraction complete' ||
        parseData.status === 'sentence complete - fixing'
      ) {
        refetchSentenceApi();
      }
    });

    return () => {
      socket.off('Status'); // Clean up the socket listener
    };
  }, [processIdFromParams, translationLanguageFromParams]);

  useEffect(() => {
    if (
      IdiomsResponse &&
      IdiomsResponse?.data.transcribe_timestamps.length > 0
    ) {
      setHasDataSentence(true);
    }
  }, [isFirstLoad, IdiomsResponse?.data.transcribe_timestamps.length]);

  useEffect(() => {
    const item = IdiomsResponse?.data.transcribe_timestamps?.find(
      ({ timestamp_end, timestamp_start }) =>
        isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
    );

    setSentenceActiveKey(item?.timestamp_start || '');
  }, [videoCurrentTime]);

  if (sentenceApiError && !isFirstLoad) {
    return <div className="text-center text-red-500">Fetching error</div>;
  }

  return (
    <SentenceContextProvider.Provider value={contextValue}>
      {IdiomsResponse?.data.transcribe_timestamps.length === 0 ||
      (IdiomsResponse?.data.transcribe_timestamps.length !== 0 &&
        IdiomsResponse?.data.transcribe_timestamps[0].idioms === undefined) ? (
        <div
          className={cn(
            '',
            translationTargetLanguage.label &&
              !hideTranslatedData &&
              'grid grid-cols-2',
          )}
        >
          <div className="">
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
                    <ArrowLeftTriangle className="w-3 flex-shrink-0" />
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

      {/* {children} */}
    </SentenceContextProvider.Provider>
  );
};

export default SentenceProvider;

export const useSentenceProvider = () => {
  const context = useContext(SentenceContextProvider);
  if (!context) {
    throw new Error('useSentenceProvider must be used inside SentenceProvider');
  }
  return context;
};
