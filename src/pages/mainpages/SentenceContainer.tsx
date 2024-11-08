/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
// import { ArrowLeftTriangle } from '@/assets/icons';
import Sentences from '@/components/customs/idiom/Sentences';
import SentenceProvider from '@/components/customs/Wrappers/SentenceProvider';
// import { socket } from '@/socket';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { ContextType } from '@/zustand/stores/videoStore';
import { useOutletContext } from 'react-router-dom';

const SentenceContainer = () => {
  // const { socket, websocketIsConnected } = useWebSocket();
  // const [searchParams] = useSearchParams();

  // const processIdFromParams = searchParams.get('processId');
  // const translationLanguageFromParams = searchParams.get('translationLanguage');

  // const { transcriptAnalyzer, getSentenceQueryData } = useIdiomServices();
  const outletContext = useOutletContext<ContextType>();
  // const { showTranslatedSentences } = useTranslate();
  // const { videoPlayer } = videoPlayerStore([
  //   'videoPlayer',
  //   // 'videoCurrentTime',
  // ]);
  // const {
  //   currentTimestamp,
  //   chunkedDuration,
  //   // setCurrentTimestamp,
  //   setChunkedDuration,
  // } = transcribeStore([
  //   'currentTimestamp',
  //   'chunkedDuration',
  //   // 'setCurrentTimestamp',
  //   'setChunkedDuration',
  // ]);

  const { sentenceActiveKey } = useIdiomsStore(['sentenceActiveKey']);

  // const { hideTranslatedData, translationTargetLanguage } = useTranslatedStore([
  //   'hideTranslatedData',
  //   'translationTargetLanguage',
  // ]);

  // const {
  // data: transcriptAnalyzerApiResponse,
  //   mutateAsync: postTranscriptAnalyzer,
  // } = useMutation(transcriptAnalyzer);

  // const updateChunkedDuration = useCallback(
  //   (time: any) => {
  //     // Binary search to find the index of the next timestamp in chunkedDuration that is greater than the time
  //     let left = 0;
  //     let right = chunkedDuration.length - 1;
  //     let nextIndex = -1;

  //     while (left <= right) {
  //       const mid = Math.floor((left + right) / 2);
  //       const midTimestamp = timestampToSeconds(chunkedDuration[mid]);

  //       if (midTimestamp <= time) {
  //         left = mid + 1;
  //       } else {
  //         nextIndex = mid;
  //         right = mid - 1;
  //       }
  //     }

  //     // If nextIndex is -1 or greater than the last index, no need to update chunkedDuration
  //     // if (nextIndex === -1) return;

  //     const newTimestamp = chunkedDuration[nextIndex];
  //     if (newTimestamp !== currentTimestamp) {
  //       setCurrentTimestamp(newTimestamp);
  //     }
  //     if (nextIndex >= chunkedDuration.length || nextIndex === -1) {
  //       // setCurrentTimestamp(durationToTimestamp(time));
  //       setCurrentTimestamp(chunkedDuration[chunkedDuration.length - 1]);
  //     }
  //   },
  //   [videoCurrentTime],
  // );

  // const {
  //   response: IdiomsResponse,
  //   refetch: refetchSentenceApi,
  //   error: sentenceApiError,
  //   isLoading: isFirstLoad,
  // } = getSentenceQueryData({
  //   queryKey: ['idiom_sentence'],
  //   payload: {
  //     process_id: processIdFromParams!,
  //     current_timestamp: currentTimestamp || '00:00:00.000',
  //     timestamp_min_range: 180,
  //   },
  //   enabled: true,
  //   refetchInterval: refetchApi || (!websocketIsConnected && 1000),
  // });

  // const SentenceProvider = ({ children }: any) => {
  //   const aasd = useMemo(() => IdiomsResponse, [IdiomsResponse]);

  //   return (
  //     <SentenceContextProvider.Provider value={{ aasd }}>
  //       {children}
  //     </SentenceContextProvider.Provider>
  //   );
  // };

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

  // useEffect(() => {
  //   if (videoPlayer.videoDuration && chunkedDuration) {
  //     const chunk = convertDurationToFormat(videoPlayer.videoDuration);
  //     setChunkedDuration(chunk);
  //   }
  // }, [videoPlayer.videoDuration]);

  // useEffect(() => {
  //   const item = IdiomsResponse?.data.transcribe_timestamps?.find(
  //     ({ timestamp_end, timestamp_start }) =>
  //       isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
  //   );

  //   setSentenceActiveKey(item?.timestamp_start || '');

  //   updateChunkedDuration(videoCurrentTime);
  // }, [videoCurrentTime]);

  // useEffect(() => {
  //   socket.on('Status', (data: string) => {
  //     const parseData = JSON.parse(data);

  //     if (parseData.status === 'sentence complete - fixed') {
  //       handlePostTranscriptAnalyzer();
  //       refetchSentenceApi();
  //     }

  //     // if (parseData.status === 'regenerated') {
  //     //   showTranslatedSentences({
  //     //     target_translation_iso_code: translationLanguageFromParams!,
  //     //   });
  //     // }

  //     if (
  //       parseData.status === 'idiom extraction complete' ||
  //       parseData.status === 'sentence complete - fixing'
  //     ) {
  //       refetchSentenceApi();
  //     }
  //   });

  //   return () => {
  //     socket.off('Status'); // Clean up the socket listener
  //   };
  // }, [processIdFromParams, translationLanguageFromParams]);

  // useEffect(() => {
  //   if (
  //     IdiomsResponse &&
  //     IdiomsResponse?.data.transcribe_timestamps.length > 0
  //   ) {
  //     setHasDataSentence(true);
  //   }
  // }, [isFirstLoad, IdiomsResponse?.data.transcribe_timestamps.length]);

  // if (sentenceApiError && !isFirstLoad) {
  //   return <div className="text-center text-red-500">Fetching error</div>;
  // }

  // const sentencesMemo = useMemo(() => {
  //   return IdiomsResponse?.data.transcribe_timestamps.map((item) => {
  //     const translatedItem = translatedSentencesDetails.find(
  //       (everyItem) => everyItem.sentence_idx === item.sentence_idx,
  //     );

  //     return (
  //       <div
  //         key={`${item.sentence_idx}-${item.sentence}-${translatedItem?.sentence}`}
  //         id={item.timestamp_start}
  //         className={cn(
  //           '',
  //           translationTargetLanguage.label &&
  //             !hideTranslatedData &&
  //             'grid grid-cols-2',
  //         )}
  //       >
  //         <div className="pb-[2rem] pt-[1rem] px-[1rem]">
  //           <SingleSentence
  //             sentenceLanguage={IdiomsResponse.data.language}
  //             {...item}
  //             // sentence={item.sentence}
  //             // sentence_idx={item.sentence_idx}
  //             // idioms={item.idioms}
  //             // status={item.status}
  //             // timestamp_start={item.timestamp_start}
  //             // timestamp_end={item.timestamp_end}
  //             // chapter={item.chapter}
  //             // segments={item.segments}
  //             // sentenceAdded={translatedItem}
  //             setTranscription={outletContext?.setTranscription}
  //             transcription={outletContext?.transcription}
  //           />
  //         </div>

  //         {translationTargetLanguage.label && !hideTranslatedData && (
  //           <div className="bg-background-translated pt-[1rem] px-[1rem]">
  //             {translatedItem ? (
  //               <SingleSentence
  //                 sentenceLanguage={IdiomsResponse.data.language}
  //                 isTranslated
  //                 {...translatedItem}
  //               />
  //             ) : (
  //               <div
  //                 className={cn(
  //                   'h-[100%] space-y-[1rem] bg-background-translated',
  //                 )}
  //               >
  //                 {Array.from({ length: 1 }).map((_, idx) => {
  //                   return (
  //                     <Skeleton
  //                       key={`learn-skeleton-key-${Math.random() + idx}`}
  //                       className={cn('h-[100%]')}
  //                     />
  //                   );
  //                 })}
  //               </div>
  //             )}
  //           </div>
  //         )}
  //       </div>
  //     );
  //   });
  // }, [
  //   IdiomsResponse,
  //   translatedSentencesDetails,
  //   translationTargetLanguage,
  //   hideTranslatedData,
  // ]);

  return (
    <div className="h-min-[100%] bg-red-500/0">
      {/* {styledSentence} */}

      <SentenceProvider>
        <Sentences active={sentenceActiveKey} outletContext={outletContext} />
      </SentenceProvider>

      {/* {(IdiomsResponse?.data.transcribe_timestamps.length === 0 ||
        (IdiomsResponse?.data.transcribe_timestamps.length !== 0 &&
          IdiomsResponse?.data.transcribe_timestamps[0].idioms ===
            undefined)) && (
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
      )} */}
    </div>
  );
};

export default SentenceContainer;
