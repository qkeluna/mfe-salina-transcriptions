/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable no-console */
/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
import { useWebSocket } from '@/components/customs/Wrappers/WebsocketProvider';
import getFileLinksService from '@/dataServices/salina/getFileLink';
import { useTranslateQuery } from '@/dataServices/salina/getTranslateQuery';
import { useIdiomServices } from '@/dataServices/salina/idiomsService';
import userTranslateRequestService from '@/dataServices/salina/postTranslate';
import { useUpdateTimestamp } from '@/dataServices/salina/updateTimestamp';
import { baseQueryKeyVideoDetails } from '@/dataServices/salina/videoServices';
import {
  getVideoTranslationsIDB,
  persistVideoTranslationIDB,
} from '@/lib/helpers/localforagehelper';
import {
  checkIfAllEmptyTimestamps,
  extractServerErrorMessage,
  populateTranslatedWords,
} from '@/lib/helpers/stringHelpers';
import { SyncingStatus } from '@/lib/typings/ICommon';
import {
  IDocumentsTranslateRequest,
  IDocumentsTranslateResponse,
} from '@/lib/typings/IDocumentsTranslate';
import { IUpdateSegment } from '@/lib/typings/ISalina';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { getTranslationService } from '@/lib/utils';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import {
  TranslatedData,
  useTranslatedStore,
} from '@/zustand/stores/translateStore';
import { useRef } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import { useGeoInfo } from './useGeoInfo';
import { useReactVirtualizeHelpers } from './useReactVirtualizeHelpers';
import { useVideo } from './useVideo';

type TranslatePayloadType = {
  target_translation_iso_code: string;
  current_timestamp?: string;
  showLoading?: boolean;
  isWordCountMatchPayload?: boolean;
  page?: number;
};

/**
 * Manages translation functionalities including fetching, posting, and updating translations.
 *
 * @returns {Object} The translation functions including showTranslatedSentences, postTranslate,
 * docsQueueTranslate, getTranslations, showTranslatedTranscript, handleUpdateTimestamp,
 * isUpdatingTimestamp, and handleLanguageSelect.
 */
const useTranslate = () => {
  const geoInfo = useGeoInfo();
  const [searchParams, setSearchParams] = useSearchParams();
  const { socket } = useWebSocket();

  const {
    getUserTranslate,
    getUserTranslateParagraph,
    getTranslatedSegments,
    getTanslatedParagraph,
    getTranslatedParagraphById,
    getTranslatedSegmentById,
    getTranslatedSentenceById,
  } = useTranslateQuery();

  const processId = searchParams.get('processId');
  // const translationService = searchParams.get('translationService');

  const { getVideoDetails } = useVideo();
  const { videoDetails } = transcribeStore(['videoDetails']);
  const { updateTranslateTimestamp } = useUpdateTimestamp();
  const { mutateAsync: mutateUpdateTimestamp, isLoading: isUpdatingTimestamp } =
    useMutation(updateTranslateTimestamp);
  const { resetReactVirtualized } = useReactVirtualizeHelpers();
  const {
    userTranslateRequest,
    userTranslateDocsRequest,
    userTranslateRequestForWordMathchCount,
    createVideoTranslation,
    getMergeTranslatedIds,
    getTranslationProgress,
  } = userTranslateRequestService();
  const { getTranslatedSentence, transcriptAnalyzer } = useIdiomServices();
  const {
    setTranslatedSentencesDetails,
    addTranslatedSentencesDetails,
    translatedSentencesDetails,
  } = useIdiomsStore([
    'setTranslatedSentencesDetails',
    'addTranslatedSentencesDetails',
    'translatedSentencesDetails',
  ]);

  const { handleGetVttLink } = getFileLinksService();
  const queryClient = useQueryClient();

  const {
    setTranslatedBy,
    selectedPlatform: selectedPlatformZustandVal,
    setSelectedLanguageValue,
    setSelectedLanguageLabel,
    setTranslationTargetLanguage,
    setShowTranslatedData,
    setIsTranslatingTranscript,
    setTranslatedProgress,
    setShowTranslatedCloseCaption,
    translationTargetLanguage,
    setOnDemandTranslation,
    setHideTranslatedData,
    isWordCountMatch,
    toReprocessTranslatedData,
    setIsWordCountMatch,
    setParsedCloseCaption,
    setIsReprocessingTranslation,
    setIsReprocessingChunk,
    // parsedCloseCaption,
    setTranslatedParagraphs,
    showTranslatedData,
    showTranslatedCloseCaption: showTranslatedCloseCaptionZustand,
    addTranslatedCloseCaption,
    addTranslatedData,
    stopTranslation,
  } = useTranslatedStore([
    'setTranslatedBy',
    'selectedPlatform',
    'setSelectedLanguageValue',
    'setSelectedLanguageLabel',
    'setTranslationTargetLanguage',
    'setHideTranslatedData',
    'setShowTranslatedData',
    'setIsTranslatingTranscript',
    'setTranslatedProgress',
    'setShowTranslatedCloseCaption',
    'translationTargetLanguage',
    'setOnDemandTranslation',
    'isWordCountMatch',
    'toReprocessTranslatedData',
    'setIsWordCountMatch',
    'setParsedCloseCaption',
    'setIsReprocessingTranslation',
    'setIsReprocessingChunk',
    'parsedCloseCaption',
    'setTranslatedParagraphs',
    'showTranslatedData',
    'showTranslatedCloseCaption',
    'addTranslatedCloseCaption',
    'addTranslatedData',
    'stopTranslation',
  ]);

  const translatePayload = {
    transcribe_id: processId!,
    // origin_translation_iso_code:
    //   videoDetails?.transcript_detected_iso_code || 'en',
    target_translation_iso_code: translationTargetLanguage.value || 'en',
    translated_by: 'gpt',
  };

  /**
   * Posts a translation request to the server.
   *
   * @param {SelectedLanguage} language - The target language for translation.
   * @param {string} [selectedPlatform='gpt'] - The platform used for translation.
   * @returns {Promise<Object>} The response data from the translation request.
   */
  const postTranslate = async (
    language: SelectedLanguage,
    selectedPlatform: string = 'gpt',
  ) => {
    const payload = {
      process_id: processId || videoDetails?._id!,
      origin_translation_iso_code:
        videoDetails?.transcript_detected_iso_code! || 'en',
      target_translation_iso_code: language.value || 'en',
      translated_by: selectedPlatform || 'gpt',
      is_reprocess: true,
      is_match_word_count: isWordCountMatch,
      model: isWordCountMatch ? 'o4-mini' : 'gpt-4o',
      to_reprocess: {
        // transcript_segment_idx: ,
        segments: toReprocessTranslatedData,
      },
      logs_parameter: geoInfo
        ? {
            ip: geoInfo.ip,
            city: geoInfo.city,
            region: geoInfo.region,
            country: geoInfo.country,
            country_name: geoInfo.country_name,
            country_code: geoInfo.country_code,
            country_code_iso3: geoInfo.country_code_iso3,
            latitude: geoInfo.latitude,
            longitude: geoInfo.longitude,
          }
        : undefined,
    };

    try {
      const response = await userTranslateRequest(payload);
      const { data } = response;

      return data;
    } catch (err) {
      console.error(err);
    }
  };

  /**
   * Translates documents in the queue.
   *
   * @param {IDocumentsTranslateRequest} payload - The request payload for document translation.
   * @returns {Promise<IDocumentsTranslateResponse|undefined>} The response from the document translation request.
   */
  const docsQueueTranslate = async (
    payload: IDocumentsTranslateRequest,
  ): Promise<IDocumentsTranslateResponse | undefined> => {
    try {
      const response = await userTranslateDocsRequest({
        _id: payload._id,
        language_translation_iso_code: payload.language_translation_iso_code,
        created_by: payload.created_by,
      });

      return response;
    } catch (err) {
      console.error(err);
    }
  };

  /**
   * Retrieves translations based on the selected platform and language.
   *
   * @param {string} selectedPlatform - The platform used for translation.
   * @param {SelectedLanguage} language - The target language for translation.
   * @param {number} [length] - The length of the translation.
   * @returns {Promise<Object>} The translation data.
   */
  const getTranslations = async (
    selectedPlatform: string,
    language: SelectedLanguage,
    length?: number,
  ) => {
    const payload = {
      transcribe_id: processId!,
      length,
      // origin_translation_iso_code:
      //   videoDetails?.transcript_detected_iso_code || 'en',
      target_translation_iso_code: language.value,
      translated_by: selectedPlatform,
    };

    try {
      const response = await getUserTranslate(payload);

      const { data } = response;

      return data;
    } catch (error) {
      console.error(error);
    }
  };

  /**
   * Displays translated closed captions based on the target translation ISO code.
   *
   * @param {TranslatePayloadType} params - The parameters for showing translated closed captions.
   */
  const showTranslatedCloseCaption = async ({
    target_translation_iso_code,
  }: TranslatePayloadType) => {
    try {
      const response = await getUserTranslate({
        ...translatePayload,
        target_translation_iso_code,
      });

      const data = response.data[0];

      setShowTranslatedCloseCaption([...data.translated_timestamps]);

      setOnDemandTranslation({
        inProgress: false,
      });

      setSearchParams(
        (prevParams) => {
          prevParams.set(
            'translationLanguage',
            target_translation_iso_code.toLocaleLowerCase(),
          );

          prevParams.set('translationService', data.translated_by);
          return prevParams;
        },
        { replace: true },
      );
    } catch (error) {
      console.error(error);
    }
  };

  /**
   * Displays translated sentences based on the target translation ISO code and current timestamp.
   *
   * @param {TranslatePayloadType} params - The parameters for showing translated sentences.
   */
  const showTranslatedSentences = async ({
    target_translation_iso_code,
    isWordCountMatchPayload = false,
    page = 1,
    accumulatedData = [],
    refetchApi = false,
  }: TranslatePayloadType & {
    accumulatedData?: any[];
    refetchApi?: boolean;
  }) => {
    const modelUsedPayload = isWordCountMatchPayload ? 'gpt_o4-mini' : 'gpt';

    if (refetchApi) {
      await persistVideoTranslationIDB(
        processId || '',
        `${selectedPlatformZustandVal}-${getTranslationService(isWordCountMatchPayload)}`,
        target_translation_iso_code,
        [],
        'sentence',
      ).then(() => {
        setTranslatedSentencesDetails([]);
      });
    }

    const persistedTranslation = await getVideoTranslationsIDB(
      processId || '',
      `${selectedPlatformZustandVal}-${getTranslationService(isWordCountMatchPayload)}`,
      target_translation_iso_code,
      'sentence',
    );

    const hasPersistedTranslation =
      persistedTranslation && persistedTranslation.length;

    let allEmptyTimestamps = false;

    if (hasPersistedTranslation) {
      const checkIfAllEmptyTimestampsResponse =
        checkIfAllEmptyTimestamps(persistedTranslation);

      allEmptyTimestamps = checkIfAllEmptyTimestampsResponse;
    }

    if (allEmptyTimestamps) {
      setShowTranslatedCloseCaption([]);
    }

    if (!allEmptyTimestamps && hasPersistedTranslation) {
      setTranslatedSentencesDetails(persistedTranslation);
      resetReactVirtualized();
      return;
    }

    try {
      const response = await getTranslatedSentence({
        process_id: translatePayload.transcribe_id!,
        target_translation_iso_code,
        translated_by: 'gpt',
        model: getTranslationService(isWordCountMatchPayload),
        page,
      });

      const { data } = response;

      const transformData = data.map((item, idx) => {
        return {
          _id: item._id,
          sentence: item.timestamp_text,
          sentence_idx: idx,
          timestamp_end: item.timestamp_end,
          timestamp_start: item.timestamp_start,
          idioms: item.idioms || [],
          words: item.words.map((word) => ({
            _id: word._id,
            timestamp_text: word.timestamp_text,
            timestamp_start: word.timestamp_start,
            timestamp_end: word.timestamp_end,
            speaker: word.speaker || '',
          })),
          version: 1,
        };
      });

      addTranslatedSentencesDetails(transformData);

      const updatedAccumulatedData = [...accumulatedData, ...transformData];

      const { page: currentPage, total_pages: totalPages } = response.metadata;

      if (currentPage === totalPages) {
        persistVideoTranslationIDB(
          processId || '',
          `${selectedPlatformZustandVal}-${getTranslationService(isWordCountMatchPayload)}`,
          target_translation_iso_code,
          updatedAccumulatedData,
          'sentence',
        );
      }

      if (currentPage < totalPages) {
        await showTranslatedSentences({
          target_translation_iso_code,
          isWordCountMatchPayload,
          // callApi: true,
          refetchApi: false,
          page: currentPage + 1,
          accumulatedData: updatedAccumulatedData,
        });

        return;
      }

      resetReactVirtualized();

      // setTranslatedSentencesDetails(response.data.transcribe_timestamps);
    } catch (error) {
      const { serverResponse } = extractServerErrorMessage(error);

      if (serverResponse === 'No Translated Sentence Found') {
        await transcriptAnalyzer({
          process_id: processId!,
          type: 'idiom',
          language_code: target_translation_iso_code,
          model: modelUsedPayload,
        });

        // handleGetVttLink({
        //   process_id: processId!,
        //   ...(target_translation_iso_code &&
        //     showTranslatedCloseCaption.length && {
        //       target_language: target_translation_iso_code,
        //     }),
        //   ...(modelUsedPayload &&
        //     showTranslatedCloseCaption.length && {
        //       translation_model: modelUsedPayload,
        //     }),
        // });
      }

      console.error(error);

      return error;
    }
  };

  /**
   * Displays the translated transcript based on the target translation ISO code.
   *
   * @param {TranslatePayloadType} params - The parameters for showing the translated transcript.
   * @param {boolean} [callCC=true] - Indicates whether to call the closed caption function.
   */
  const showTranslatedTranscript = async ({
    target_translation_iso_code,
    // callCC = true,
  }: TranslatePayloadType & { callCC?: boolean }) => {
    // console.log({ target_translation_iso_code, callCC });
    try {
      const response = await getUserTranslate({
        ...translatePayload,
        target_translation_iso_code,
        length: 30,
        model_used: isWordCountMatch ? 'o4-mini' : 'gpt-4o',
      });

      // const progress = response.data[0]?.progress_bar;

      // if (progress === null) {
      //   setTimeout(() => {
      //     showTranslatedTranscript({ target_translation_iso_code });
      //   }, 1000);
      //   return;
      // }

      // if (progress === undefined) {
      //   setTranslatedProgress(response.data.progress_bar.percentDoneAsNumber);
      //   setTimeout(() => {
      //     showTranslatedTranscript({ target_translation_iso_code });
      //   }, 1000);

      //   return;
      // }

      // if (callCC) {
      //   await showTranslatedCloseCaption({ target_translation_iso_code });
      // }

      // await showTranslatedSentences({ target_translation_iso_code });

      setTranslatedProgress(response.data[0].progress_bar.percentDoneAsNumber);
      setShowTranslatedData(response.data[0].translated_timestamps);
      setTranslatedBy(response.data[0].translations);
      setIsTranslatingTranscript(false);
      setTranslatedProgress(0);
    } catch (error) {
      setIsTranslatingTranscript(false);
      setTranslatedProgress(0);

      console.error(error);
    }
  };

  /**
   * Updates the translation timestamp.
   *
   * @param {IUpdateSegment} payload - The payload containing the update information.
   */
  const handleUpdateTimestamp = async (payload: IUpdateSegment) => {
    mutateUpdateTimestamp(
      {
        translated_by: 'gpt',
        process_id: processId as string,
        language_code: translationTargetLanguage.value,
        segment_id: payload.segment_id,
        segment_text: payload.segment_text!,
        timestamp_start: payload.timestamp_start!,
        timestamp_end: payload.timestamp_end!,
      },
      {
        onSuccess: async () => {
          try {
            const response = await getTranslations(
              selectedPlatformZustandVal,
              translationTargetLanguage,
            );

            setShowTranslatedCloseCaption(response?.[0].translated_timestamps);
          } catch (error) {
            console.error(error);
          }

          await getVideoDetails({ isChunking: true });
        },
        onError: (error: any) => {
          console.error(error);
        },
      },
    );
  };

  /**
   * Creates a translation file for a specific language and for word match count.
   *
   * @param {SelectedLanguage} language - The target language for the translation file.
   * @param {Function} setParsedCloseCaption - Function to set parsed close captions.
   */
  const createTranslateForWordMatchCount = async ({
    language,
    isWordCountMatchPayload,
    reprocess = false,
    // toReprocessData,
    transcriptSegemtIdx,
    paragraph_id,
  }: {
    language: SelectedLanguage;
    isWordCountMatchPayload: boolean;
    reprocess?: boolean;
    // toReprocessData?: any[];
    transcriptSegemtIdx?: number;
    paragraph_id?: string;
  }) => {
    const payload = {
      process_id: processId!,
      translated_by: 'gpt',
      ...(paragraph_id && { paragraph_id }),
      origin_translation_iso_code:
        videoDetails?.transcript_detected_iso_code || 'en',
      target_translation_iso_code: language.value || 'en',
      is_reprocess: reprocess,
      is_match_word_count: isWordCountMatchPayload,
      model: getTranslationService(isWordCountMatchPayload),
    };

    console.log({ transcriptSegemtIdx });

    setTranslatedProgress(0);

    const clonedShowTranslatedCloseCaption = showTranslatedCloseCaptionZustand;
    const clonedShowTranslatedParagraphs = showTranslatedData;
    const clonedTranslatedSentencesDetails = translatedSentencesDetails;

    if (paragraph_id) {
      setIsReprocessingChunk(true);
    } else {
      // setIsReprocessingTranslation(true);
      setTranslatedSentencesDetails([]);
      setShowTranslatedCloseCaption([]);
      setShowTranslatedData([]);
      setIsTranslatingTranscript(true);
      setParsedCloseCaption([]);
    }

    try {
      const response = await userTranslateRequestForWordMathchCount(payload);

      const { data } = response;
      socket.emit('join_room', data._id);

      setSelectedLanguageValue(language.value);
      setSelectedLanguageLabel(language.label);
      setTranslationTargetLanguage(language);
      setHideTranslatedData(false);
    } catch (error) {
      console.error(error);
      setIsTranslatingTranscript(false);

      // setSearchParams((prev) => {
      //   prev.delete('translationLanguage');
      //   prev.delete('translationService');
      //   return prev;
      // });

      if (reprocess) {
        setIsWordCountMatch(isWordCountMatchPayload);
      }

      setIsReprocessingTranslation(false);

      // if (!paragraph_id) {
      //   // setParsedCloseCaption(clonedParseCC);
      //   setShowTranslatedData(clonedShowTranslatedParagraphs);
      //   setShowTranslatedCloseCaption(clonedShowTranslatedCloseCaption);
      // }
      setShowTranslatedData(clonedShowTranslatedParagraphs);
      setShowTranslatedCloseCaption(clonedShowTranslatedCloseCaption);
      setTranslatedSentencesDetails(clonedTranslatedSentencesDetails);

      return 'error';
    }
  };

  /**
   * Creates a translation file for a specific language.
   *
   * @param {SelectedLanguage} language - The target language for the translation file.
   * @param {Function} setParsedCloseCaption - Function to set parsed close captions.
   */
  const createTranslateFile = async ({
    language,
    isWordCountMatchPayload,
    reprocess = false,
    toReprocessData,
    transcriptSegemtIdx,
  }: {
    language: SelectedLanguage;
    isWordCountMatchPayload: boolean;
    reprocess?: boolean;
    toReprocessData?: any[];
    transcriptSegemtIdx?: number;
  }) => {
    // "process_id": "string",
    // "origin_translation_iso_code": "string",
    // "target_translation_iso_code": "string",
    // "translated_by": "string",
    // "is_reprocess": false,
    // "is_match_word_count": false,
    // "model": "gpt-4o",
    // "to_reprocess": []

    const payload = {
      process_id: processId!,
      origin_translation_iso_code:
        videoDetails?.transcript_detected_iso_code || 'en',
      target_translation_iso_code: language.value || 'en',
      translated_by: 'gpt',
      is_reprocess: reprocess,
      is_match_word_count: isWordCountMatchPayload,
      model: getTranslationService(isWordCountMatchPayload),
      // to_reprocess: toReprocessData || [],
      to_reprocess: {
        ...(typeof transcriptSegemtIdx !== 'undefined' && {
          transcript_segment_idx: transcriptSegemtIdx,
        }),
        ...(toReprocessData && {
          segments: toReprocessData,
        }),
      },

      // process_id: processId!,
      // origin_translation_iso_code:
      //   videoDetails?.transcript_detected_iso_code || 'en',
      // target_translation_iso_code: language.value || 'en',
      // translated_by: 'gpt',
      // is_reprocess: isReprocessTranslatedData,
      // is_match_word_count: true,
      // model: 'o1-mini',
      // to_reprocess: toReprocessTranslatedData,

      // logs_parameter: geoInfo
      //   ? {
      //       ip: geoInfo.ip,
      //       city: geoInfo.city,
      //       region: geoInfo.region,
      //       country: geoInfo.country,
      //       country_name: geoInfo.country_name,
      //       country_code: geoInfo.country_code,
      //       country_code_iso3: geoInfo.country_code_iso3,
      //       latitude: geoInfo.latitude,
      //       longitude: geoInfo.longitude,
      //     }
      //   : undefined,
    };

    // const clonedParseCC = parsedCloseCaption;

    try {
      const response = await userTranslateRequest(payload);

      const { data } = response;
      socket.emit('join_room', data._id);

      if (!toReprocessData) {
        setTranslatedSentencesDetails([]);
        setShowTranslatedCloseCaption([]);
        // setShowTranslatedData([]);
        setIsTranslatingTranscript(true);
      }

      if (setParsedCloseCaption) {
        setParsedCloseCaption([]);
      }

      setSelectedLanguageValue(language.value);
      setSelectedLanguageLabel(language.label);
      setTranslationTargetLanguage(language);
      setHideTranslatedData(false);
    } catch (error) {
      setIsTranslatingTranscript(false);

      if (reprocess) {
        setIsWordCountMatch(!isWordCountMatchPayload);
      }
      // if (clonedParseCC) {
      //   setParsedCloseCaption(clonedParseCC);
      //   setTranslationTargetLanguage(clonedLanguage);
      //   console.log({ clonedLanguage });
      //   return;
      // }

      setHideTranslatedData(true);
      setSearchParams((prev) => {
        prev.delete('translationLanguage');
        prev.delete('translationService');
        return prev;
      });
    }
  };

  const translateVideo = async ({
    language,
    isWordCountMatchPayload,
    reprocess = false,
    toReprocessData,
  }: {
    language: SelectedLanguage;
    isWordCountMatchPayload: boolean;
    reprocess?: boolean;
    toReprocessData?: any[];
  }) => {
    console.log({ toReprocessData });
    // const payload = {
    //   process_id: processId!,
    //   origin_translation_iso_code:
    //     videoDetails?.transcript_detected_iso_code || 'en',
    //   target_translation_iso_code: language.value || 'en',
    //   translated_by: 'gpt',
    //   is_reprocess: reprocess,
    //   is_match_word_count: isWordCountMatchPayload,
    //   model: isWordCountMatchPayload ? 'o1-mini' : 'gpt-4o',
    //   // to_reprocess: toReprocessData || [],
    //   to_reprocess: {
    //     ...(typeof transcriptSegemtIdx !== 'undefined' && {
    //       transcript_segment_idx: transcriptSegemtIdx,
    //     }),
    //     ...(toReprocessData && {
    //       segments: toReprocessData,
    //     }),
    //   },
    // };

    const payload = {
      process_id: processId!,
      origin_translation_iso_code:
        videoDetails?.transcript_detected_iso_code || 'en',
      target_translation_iso_code: language.value || 'en',
      translated_by: 'gpt',
      model: getTranslationService(isWordCountMatchPayload),
    };

    try {
      const response = await createVideoTranslation(payload);

      const { data } = response;
      socket.emit('join_room', data._id);

      // if (!toReprocessData) {
      //   setTranslatedSentencesDetails([]);
      //   setShowTranslatedCloseCaption([]);
      //   setShowTranslatedData([]);
      //   setIsTranslatingTranscript(true);
      // }

      setTranslatedSentencesDetails([]);
      setShowTranslatedCloseCaption([]);
      setShowTranslatedData([]);
      setIsTranslatingTranscript(true);

      if (setParsedCloseCaption) {
        setParsedCloseCaption([]);
      }

      setSelectedLanguageValue(language.value);
      setSelectedLanguageLabel(language.label);
      setTranslationTargetLanguage(language);
      setHideTranslatedData(false);
      resetReactVirtualized();
    } catch (error) {
      setIsTranslatingTranscript(false);

      if (reprocess) {
        setIsWordCountMatch(!isWordCountMatchPayload);
      }
      // if (clonedParseCC) {
      //   setParsedCloseCaption(clonedParseCC);
      //   setTranslationTargetLanguage(clonedLanguage);
      //   console.log({ clonedLanguage });
      //   return;
      // }

      setHideTranslatedData(true);
      setSearchParams((prev) => {
        prev.delete('translationLanguage');
        prev.delete('translationService');
        return prev;
      });
      resetReactVirtualized();
    }
  };

  /**
   * Shows translated closed captions for a specific language.
   *
   * @param {SelectedLanguage} language - The target language for the closed captions.
   */
  const showTranslatedClosedCaption = async ({
    language,
    target_translation_iso_code,
    isWordCountMatchPayload,
  }: {
    language?: SelectedLanguage;
    target_translation_iso_code?: string;
    isWordCountMatchPayload?: boolean;
  }) => {
    try {
      const response = await getUserTranslate({
        transcribe_id: processId!,
        // origin_translation_iso_code:
        //   videoDetails?.transcript_detected_iso_code || 'en',
        target_translation_iso_code:
          target_translation_iso_code || language?.value!,
        // translated_by: selectedPlatformZustandVal,
        translated_by: 'gpt',
        model_used: getTranslationService(isWordCountMatchPayload || false),
      });

      const data = response.data[0];

      setShowTranslatedCloseCaption([...data.translated_timestamps]);

      return response;
    } catch (error) {
      console.error(error);
    }
  };

  /**
   * Handles the retrieval of the translation transcript for a specific language.
   *
   * @param {SelectedLanguage} language - The target language for the translation transcript.
   * @param {Function} setParsedCloseCaption - Function to set parsed close captions.
   */
  const handleGetTranslationTranscript = async ({
    language,
    isWordCountMatchPayload,
    reprocess = false,
    page = 1,
    accumulatedData = [],
    fetchApi = false,
  }: {
    language: SelectedLanguage;
    isWordCountMatchPayload: boolean;
    reprocess?: boolean;
    page?: number;
    accumulatedData?: any[];
    fetchApi?: boolean;
  }) => {
    // const clonedShowTranslatedCloseCaption = showTranslatedCloseCaptionZustand;
    // const clonedShowTranslatedParagraphs = showTranslatedData;
    // const clonedTranslatedSentencesDetails = translatedSentencesDetails;

    let allEmptyTimestamps = false;

    const persistedData = await getVideoTranslationsIDB(
      processId || '',
      `${selectedPlatformZustandVal}-${getTranslationService(isWordCountMatchPayload)}`,
      language.value,
    );

    if (persistedData) {
      const checkIfAllEmptyTimestampsResponse =
        checkIfAllEmptyTimestamps(persistedData);

      allEmptyTimestamps = checkIfAllEmptyTimestampsResponse;
    }

    if (fetchApi || allEmptyTimestamps) {
      console.log('fetching api');
      await persistVideoTranslationIDB(
        processId || '',
        `${selectedPlatformZustandVal}-${getTranslationService(isWordCountMatchPayload)}`,
        language.value,
        [],
      ).then(() => {
        setShowTranslatedData([]);
      });
    }

    if (!fetchApi && persistedData && !allEmptyTimestamps) {
      setShowTranslatedData(persistedData);
      return;
    }

    try {
      const response = await getUserTranslateParagraph({
        process_id: processId!,
        language_code: language.value,
        model_used: getTranslationService(isWordCountMatchPayload),
        page,
      });

      const translatedData = response.data;

      const parsedParagraphs: TranslatedData[] = translatedData.map(
        (item, idx) => {
          return {
            _id: item._id || '',
            version: 0,
            timestamp_end: item.timestamp_end || '',
            timestamp_start: item.timestamp_start || '',
            paragraph_id: item.original_paragraph_id,
            transcription_segment: idx,
            index_item: idx,
            timestamp_text: item.timestamp_text,
            paragraph_idx: idx,
            // segments: item.segments.map((segment, idx) => {
            //   return {
            //     _id: segment._id,
            //     segment_idx: idx,
            //     timestamp_text: segment.timestamp_text,
            //     timestamp_start: segment.timestamp_start,
            //     timestamp_end: segment.timestamp_end,
            //     words: segment.words.map((word) => {
            //       return {
            //         _id: word._id,
            //         timestamp_text: word.timestamp_text,
            //         timestamp_end: word.timestamp_end,
            //         timestamp_start: word.timestamp_start,
            //       };
            //     }),
            //   };
            // }),

            words: item?.words?.flatMap((word) => {
              return {
                _id: word._id,
                timestamp_text: word.timestamp_text,
                timestamp_end: word.timestamp_end,
                timestamp_start: word.timestamp_start,
              };
            }),
          };
        },
      );

      parsedParagraphs.forEach((item) => {
        addTranslatedData(item);
      });

      const { page: currentPage, total_pages: totalPages } =
        response.pagination;

      const updatedAccumulatedData = [...accumulatedData, ...parsedParagraphs];

      console.log(
        'persist',
        `${selectedPlatformZustandVal}-${getTranslationService(isWordCountMatchPayload)}`,
        isWordCountMatchPayload,
      );

      if (currentPage === totalPages) {
        setIsTranslatingTranscript(false);
        setTranslatedProgress(0);

        persistVideoTranslationIDB(
          processId || '',
          `${selectedPlatformZustandVal}-${getTranslationService(isWordCountMatchPayload)}`,
          language.value,
          updatedAccumulatedData,
        );
      }

      if (currentPage < totalPages) {
        const currentProgress = Math.floor((currentPage / totalPages) * 100);

        setTranslatedProgress(currentProgress);
        await handleGetTranslationTranscript({
          language,
          isWordCountMatchPayload,
          reprocess,
          page: currentPage + 1,
          accumulatedData: updatedAccumulatedData,
          fetchApi: false,
        });

        return;
      }

      // setIsTranslatingTranscript(false);
      // setTranslatedProgress(0);

      if (translatedData.length === 0) {
        if (reprocess) {
          createTranslateForWordMatchCount({
            language,
            isWordCountMatchPayload,
            reprocess,
          });

          return;
        }

        createTranslateFile({
          language,
          isWordCountMatchPayload,
          reprocess,
        });
      }

      return {
        success: true,
      };
    } catch (error) {
      // translateVideo({
      //   language,
      //   isWordCountMatchPayload,
      //   reprocess,
      // });

      const { serverResponse, detail } = extractServerErrorMessage(error);

      const errorMessages = [
        'Sentence not found',
        'Not Found',
        'Transcription not found',
      ];

      const lowercasedErrors = errorMessages.map((msg) => msg.toLowerCase());

      if (
        lowercasedErrors.includes(serverResponse?.toLowerCase()) ||
        lowercasedErrors.includes(serverResponse) ||
        lowercasedErrors.includes(detail?.toLowerCase()) ||
        lowercasedErrors.includes(detail)
      ) {
        if (reprocess) {
          createTranslateForWordMatchCount({
            language,
            isWordCountMatchPayload,
            reprocess,
          });

          return {
            success: false,
          };
        }

        translateVideo({
          language,
          isWordCountMatchPayload,
          reprocess,
        });

        return {
          success: false,
        };

        // if (reprocess) {
        //   createTranslateForWordMatchCount({
        //     language,
        //     isWordCountMatchPayload,
        //     reprocess,
        //   });

        //   return;
        // }

        // createTranslateFile({
        //   language,
        //   isWordCountMatchPayload,
        //   reprocess,
        // });

        // return;
      }

      // setShowTranslatedData(clonedShowTranslatedParagraphs);
      // setTranslatedSentencesDetails(clonedTranslatedSentencesDetails);
      // setShowTranslatedCloseCaption(clonedShowTranslatedCloseCaption);

      setIsTranslatingTranscript(false);

      console.log(error);

      return {
        success: false,
      };
    }
  };

  const showTranslatedSegments = async ({
    process_id,
    target_translation_iso_code,
    model_used,
    skip = 1,
    accumulatedData = [],
    fetchApi = false,
    isWordCountMatchPayload = false,
  }: {
    process_id: string;
    target_translation_iso_code: string;
    model_used: string;
    skip?: number;
    accumulatedData?: any[];
    fetchApi?: boolean;
    isWordCountMatchPayload?: boolean;
  }) => {
    if (fetchApi) {
      await persistVideoTranslationIDB(
        processId || '',
        `${selectedPlatformZustandVal}-${getTranslationService(isWordCountMatchPayload)}`,
        target_translation_iso_code,
        [],
        'close_caption',
      ).then(() => {
        setShowTranslatedCloseCaption([]);
      });
    }

    const persistedCloseCaption = await getVideoTranslationsIDB(
      processId || '',
      `${selectedPlatformZustandVal}-${model_used}`,
      target_translation_iso_code,
      'close_caption',
    );

    const hasPersistedCloseCaption =
      persistedCloseCaption && persistedCloseCaption.length;

    let allEmptyTimestamps = false;

    if (hasPersistedCloseCaption) {
      const checkIfAllEmptyTimestampsResponse = checkIfAllEmptyTimestamps(
        persistedCloseCaption,
      );

      console.log({ checkIfAllEmptyTimestampsResponse });

      allEmptyTimestamps = checkIfAllEmptyTimestampsResponse;
    }

    if (allEmptyTimestamps) {
      setShowTranslatedCloseCaption([]);
    }

    if (!allEmptyTimestamps && hasPersistedCloseCaption) {
      setShowTranslatedCloseCaption(persistedCloseCaption);
      return;
    }

    try {
      const response = await getTranslatedSegments({
        process_id,
        target_translation_iso_code,
        model_used,
        skip,
      });

      const { data, metadata } = response;

      const transfromedResponse = data.map((item) => {
        return {
          _id: item.id || item._id,
          timestamp_start: item.timestamp_start,
          timestamp_end: item.timestamp_end,
          timestamp_text: item.timestamp_text,
          words: item.words.map((word) => {
            return {
              _id: word._id,
              timestamp_start: word.timestamp_start,
              timestamp_end: word.timestamp_end,
              timestamp_text: word.timestamp_text,
            };
          }),
        };
      });

      transfromedResponse.forEach((item) => {
        addTranslatedCloseCaption(item);
      });

      const updatedAccumulatedData = [
        ...accumulatedData,
        ...transfromedResponse,
      ];

      if (metadata.skip === metadata.total_pages) {
        persistVideoTranslationIDB(
          process_id,
          `${selectedPlatformZustandVal}-${model_used}`,
          target_translation_iso_code,
          updatedAccumulatedData,
          'close_caption',
        );
      }

      if (metadata.skip < metadata.total_pages) {
        await showTranslatedSegments({
          process_id,
          target_translation_iso_code,
          model_used,
          skip: metadata.skip + 1,
          accumulatedData: updatedAccumulatedData,
          isWordCountMatchPayload,
        });
      }
    } catch (error) {
      console.error(error);
    }
  };

  const showTranslatedParagraphs = async () => {
    try {
      const response = await getTanslatedParagraph({
        transcribe_id: '67caa37aac362ac65fc863f3',
        target_translation_iso_code: 'ru',
      });

      const populatedParagraphs = populateTranslatedWords(
        response.data.transcribe_timestamps,
      );

      setTranslatedParagraphs({
        ...response.data,
        transcribe_timestamps: populatedParagraphs,
      });
    } catch (error) {
      console.error(error);
    }
  };

  /**
   * Handles the selection of a language for translation.
   *
   * @param {Object} params - The parameters for language selection.
   * @param {SelectedLanguage} params.language - The selected language.
   */
  const handleLanguageSelect = async ({
    language,
    isWordCountMatchPayload,
    reprocess = false,
  }: {
    language: SelectedLanguage;
    isWordCountMatchPayload: boolean;
    reprocess?: boolean;
  }) => {
    setTranslationTargetLanguage(language);
    setTranslatedProgress(0);
    // const modelUsedPayload = getTranslationService(isWordCountMatchPayload);

    setSelectedLanguageValue(language.value);
    setSelectedLanguageLabel(language.label);
    setTranslationTargetLanguage(language);
    stopTranslation.current = false;
    // setHideTranslatedData(false);
    // setIsTranslatingTranscript(false);

    // try {
    //   const modelUsedPayload = getTranslationService(isWordCountMatchPayload);

    //   const persistedTranslation = await getVideoTranslationsIDB(
    //     processId || '',
    //     // selectedPlatformZustandVal,
    //     `${selectedPlatformZustandVal}-${modelUsedPayload}`,
    //     language.value,
    //   );

    //   if (persistedTranslation) {
    //     setSelectedLanguageValue(language.value);
    //     setSelectedLanguageLabel(language.label);
    //     setTranslationTargetLanguage(language);
    //     setHideTranslatedData(false);
    //     setIsTranslatingTranscript(false);

    //     setShowTranslatedData(persistedTranslation);

    //     showTranslatedSentences({
    //       target_translation_iso_code: language.value,
    //       isWordCountMatchPayload,
    //     });

    //     showTranslatedSegments({
    //       process_id: processId!,
    //       target_translation_iso_code: language.value,
    //       model_used: modelUsedPayload,
    //       isWordCountMatchPayload,
    //     });

    //     resetReactVirtualized();

    //     handleGetVttLink({
    //       process_id: processId!,
    //       ...(language.label &&
    //         showTranslatedCloseCaption.length && {
    //           target_language: language.value,
    //         }),
    //       ...(modelUsedPayload &&
    //         showTranslatedCloseCaption.length && {
    //           translation_model: modelUsedPayload,
    //         }),
    //     });
    //   } else {
    //     // showTranslatedParagraphs();
    //     setHideTranslatedData(false);

    //     setIsTranslatingTranscript(true);
    //     setTranslatedSentencesDetails([]);
    //     setShowTranslatedCloseCaption([]);
    //     setShowTranslatedData([]);
    //     setParsedCloseCaption([]);
    //     setParsedTranslatedParagraphs([]);

    //     const response = await handleGetTranslationTranscript({
    //       language,
    //       isWordCountMatchPayload,
    //       reprocess,
    //     });

    //     if (response?.success) {
    //       showTranslatedSegments({
    //         process_id: processId!,
    //         target_translation_iso_code: language.value,
    //         model_used: modelUsedPayload,
    //         isWordCountMatchPayload,
    //         fetchApi: true,
    //       });

    //       showTranslatedSentences({
    //         target_translation_iso_code: language.value,
    //         isWordCountMatchPayload,
    //         refetchApi: true,
    //       });
    //     }

    //     // resetReactVirtualized();
    //   }
    // } catch (err) {
    //   console.error(err);
    // }

    handleGetTranslationProgress({
      target_translation_iso_code: language.value,
      isMatchWordCountPayload: isWordCountMatchPayload,
      reprocess,
    });
  };

  const handleGetMergeTranslatedId = async (payload: {
    process_id: string;
    language: string;
    model_used: string;
    timestamp_start: string;
    timestamp_end: string;
    version: number;
    limit?: 100;
  }) => {
    try {
      const response = await getMergeTranslatedIds(payload);
      return response;
    } catch (error) {
      console.error(error);
    }
  };

  // Refetch the paragraph by id, update the translated paragraph UI, and persist the updated paragraph to the IDB
  const handleUpdateParagraphById = async ({
    language,
    payload,
  }: {
    language: SelectedLanguage;
    payload: {
      process_id: string;
      ids: string[];
    };
  }) => {
    const modelUsedPayload = getTranslationService(isWordCountMatch);

    try {
      const response = await getTranslatedParagraphById(payload);

      if (response.data) {
        const clonedShowTranslatedParagraphs = [...showTranslatedData];

        // create map of updated paragraphs by ID
        const updatedParagraphsById = Object.fromEntries(
          response.data.map((item) => [item._id, item]),
        );

        const updatedParagraphs = clonedShowTranslatedParagraphs.map((item) => {
          if (
            payload.ids.includes(item._id) &&
            updatedParagraphsById[item._id]
          ) {
            const updatedItem = updatedParagraphsById[item._id];
            return {
              ...item,
              timestamp_text:
                updatedItem.timestamp_text || updatedItem.text || '',
              timestamp_start:
                updatedItem.timestamp_start || item.timestamp_start,
              timestamp_end: updatedItem.timestamp_end || item.timestamp_end,
              words:
                updatedItem.words?.map((word) => ({
                  _id: word._id,
                  timestamp_text: word.timestamp_text,
                  timestamp_start: word.timestamp_start,
                  timestamp_end: word.timestamp_end,
                })) || item.words,
              syncing_status: 'synced' as SyncingStatus,
            };
          }
          return item;
        });

        setShowTranslatedData(updatedParagraphs);

        setTimeout(() => {
          const paragraphsWithStatus = updatedParagraphs.map((item) => ({
            ...item,
            syncing_status:
              item.syncing_status === 'synced' ? '' : item.syncing_status,
          }));

          setShowTranslatedData(paragraphsWithStatus);

          persistVideoTranslationIDB(
            processId || '',
            `${selectedPlatformZustandVal}-${modelUsedPayload}`,
            language.value,
            paragraphsWithStatus,
          );
        }, 3000);
      }
    } catch (error) {
      console.error(error);

      const updatedTranslatedData = showTranslatedData.map((item) => {
        const newStatus: SyncingStatus = item.syncing_status ? 'failed' : '';

        return {
          ...item,
          syncing_status: newStatus,
        };
      });

      setShowTranslatedData(updatedTranslatedData);

      persistVideoTranslationIDB(
        processId || '',
        `${selectedPlatformZustandVal}-${modelUsedPayload}`,
        language.value,
        updatedTranslatedData,
      );
    }
  };

  const handleUpdateSegmentsById = async ({
    language,
    payload,
  }: {
    language: SelectedLanguage;
    payload: {
      process_id: string;
      ids: string[];
    };
  }) => {
    const modelUsedPayload = getTranslationService(isWordCountMatch);

    try {
      const response = await getTranslatedSegmentById(payload);

      if (response.data) {
        const clonedShowTranslatedCloseCaption = [
          ...showTranslatedCloseCaptionZustand,
        ];

        // create map of updated segments by ID
        const updatedSegmentsById = Object.fromEntries(
          response.data.map((item) => [item._id, item]),
        );
        const updatedSegments = clonedShowTranslatedCloseCaption.map((item) => {
          if (payload.ids.includes(item._id) && updatedSegmentsById[item._id]) {
            const updatedItem = updatedSegmentsById[item._id];
            return {
              ...item,
              timestamp_text:
                updatedItem.timestamp_text || updatedItem.text || '',
              timestamp_start:
                updatedItem.timestamp_start || item.timestamp_start,
              timestamp_end: updatedItem.timestamp_end || item.timestamp_end,
              words:
                updatedItem.words?.map((word) => ({
                  _id: word._id,
                  timestamp_text: word.timestamp_text,
                  timestamp_start: word.timestamp_start,
                  timestamp_end: word.timestamp_end,
                })) || item.words,
              syncing_status: 'synced' as SyncingStatus,
            };
          }
          return item;
        });

        setShowTranslatedCloseCaption(updatedSegments);

        setTimeout(() => {
          const segmentsWithStatus = updatedSegments.map((item) => ({
            ...item,
            syncing_status:
              item.syncing_status === 'synced' ? '' : item.syncing_status,
          }));

          setShowTranslatedCloseCaption(segmentsWithStatus);

          persistVideoTranslationIDB(
            processId || '',
            `${selectedPlatformZustandVal}-${modelUsedPayload}`,
            language.value,
            segmentsWithStatus,
            'close_caption',
          );
        }, 3000);
      }
    } catch (error) {
      console.error(error);

      const updatedTranslatedData = showTranslatedCloseCaptionZustand.map(
        (item) => {
          const newStatus: SyncingStatus = item.syncing_status ? 'failed' : '';

          return {
            ...item,
            syncing_status: newStatus,
          };
        },
      );

      setShowTranslatedCloseCaption(updatedTranslatedData);

      persistVideoTranslationIDB(
        processId || '',
        `${selectedPlatformZustandVal}-${modelUsedPayload}`,
        language.value,
        updatedTranslatedData,
        'close_caption',
      );
    }
  };

  const handleUpdateSentencesById = async ({
    language,
    payload,
  }: {
    language: SelectedLanguage;
    payload: {
      process_id: string;
      ids: string[];
    };
  }) => {
    const modelUsedPayload = getTranslationService(isWordCountMatch);

    try {
      const response = await getTranslatedSentenceById(payload);

      if (response.data) {
        const clonedShowTranslatedSentences = [...translatedSentencesDetails];

        // create map of updated sentences by ID
        const updatedSentencesById = Object.fromEntries(
          response.data.map((item) => [item._id, item]),
        );

        const updatedSentences = clonedShowTranslatedSentences.map((item) => {
          if (
            payload.ids.includes(item._id) &&
            updatedSentencesById[item._id]
          ) {
            const updatedItem = updatedSentencesById[item._id];
            return {
              ...item,
              sentence:
                updatedItem.timestamp_text || updatedItem.sentence || '',
              timestamp_start:
                updatedItem.timestamp_start || item.timestamp_start,
              timestamp_end: updatedItem.timestamp_end || item.timestamp_end,
              words:
                updatedItem.words?.map((word) => ({
                  _id: word._id,
                  timestamp_text: word.timestamp_text,
                  timestamp_start: word.timestamp_start,
                  timestamp_end: word.timestamp_end,
                })) || item.words,
              syncing_status: 'synced' as SyncingStatus,
            };
          }
          return item;
        });

        setTranslatedSentencesDetails(updatedSentences);

        setTimeout(() => {
          const sentencesWithStatus = updatedSentences.map((item) => ({
            ...item,
            syncing_status:
              item.syncing_status === 'synced' ? '' : item.syncing_status,
          }));

          setTranslatedSentencesDetails(sentencesWithStatus);

          persistVideoTranslationIDB(
            processId || '',
            `${selectedPlatformZustandVal}-${modelUsedPayload}`,
            language.value,
            sentencesWithStatus,
            'sentence',
          );
        }, 3000);
      }
    } catch (error) {
      console.error(error);

      const updatedTranslatedData = translatedSentencesDetails.map((item) => {
        const newStatus: SyncingStatus = item.syncing_status ? 'failed' : '';

        return {
          ...item,
          syncing_status: newStatus,
        };
      });

      setTranslatedSentencesDetails(updatedTranslatedData);

      persistVideoTranslationIDB(
        processId || '',
        `${selectedPlatformZustandVal}-${modelUsedPayload}`,
        language.value,
        updatedTranslatedData,
        'sentence',
      );
    }
  };

  const isTranslationProgressInProgress = useRef(false);

  // isInProgressRef,
  // setIsInProgressRef

  const handleGetTranslationProgress = async ({
    target_translation_iso_code,
    isMatchWordCountPayload = false,
    fetchApi = false,
    reprocess = false,
    callIdiomAnalyzer = false,
    resetTranslation = true,
  }: {
    target_translation_iso_code: string;
    isMatchWordCountPayload: boolean;
    fetchApi?: boolean;
    reprocess?: boolean;
    callIdiomAnalyzer?: boolean;
    resetTranslation?: boolean;
  }) => {
    if (
      !target_translation_iso_code ||
      isTranslationProgressInProgress.current ||
      stopTranslation.current
    )
      return;

    // Generate a unique ID for this invocation
    isTranslationProgressInProgress.current = true;

    if (resetTranslation) {
      setTimeout(() => {
        setTranslatedSentencesDetails([]);
        setShowTranslatedCloseCaption([]);
        setShowTranslatedData([]);
        setIsTranslatingTranscript(true);
        setHideTranslatedData(false);
      }, 0);
    }

    resetReactVirtualized();

    const modelUsedPayload = getTranslationService(isMatchWordCountPayload);

    const language = {
      value: target_translation_iso_code!,
      label: target_translation_iso_code!,
    };

    try {
      const response = await getTranslationProgress({
        process_id: processId!,
        target_translation_iso_code,
        model_used: modelUsedPayload,
      });

      const progressPercent = response.data.progress_percent_whole;
      const wholeNumberPercentage = Math.floor(Number(progressPercent));
      setTranslatedProgress(wholeNumberPercentage);

      if (wholeNumberPercentage !== 100) {
        // setTranslatedSentencesDetails([]);
        // setShowTranslatedCloseCaption([]);
        // setShowTranslatedData([]);
        // setIsTranslatingTranscript(true);

        setTimeout(() => {
          isTranslationProgressInProgress.current = false;
          handleGetTranslationProgress({
            target_translation_iso_code: target_translation_iso_code!,
            isMatchWordCountPayload: isMatchWordCountPayload,
            callIdiomAnalyzer: true,
            resetTranslation: false,
          });
        }, 1500);
        return;
      }

      if (
        wholeNumberPercentage === 100
        // !isTranslatedSegmentFetched.current
      ) {
        setIsTranslatingTranscript(false);
        setIsReprocessingTranslation(false);
        setHideTranslatedData(false);
        setTranslatedProgress(0);
        isTranslationProgressInProgress.current = false;

        showTranslatedSegments({
          process_id: processId!,
          target_translation_iso_code: target_translation_iso_code!,
          model_used: modelUsedPayload,
          isWordCountMatchPayload: isMatchWordCountPayload,
          fetchApi,
        });

        showTranslatedSentences({
          target_translation_iso_code: target_translation_iso_code!,
          isWordCountMatchPayload: isMatchWordCountPayload,
          refetchApi: fetchApi,
        });

        handleGetTranslationTranscript({
          language,
          isWordCountMatchPayload: isMatchWordCountPayload,
          fetchApi,
        });

        if (callIdiomAnalyzer) {
          transcriptAnalyzer({
            process_id: processId!,
            type: 'idiom',
            language_code: target_translation_iso_code!,
            model: modelUsedPayload,
          });
        }

        handleGetVttLink({
          process_id: processId!,
          ...(target_translation_iso_code && {
            target_language: target_translation_iso_code,
          }),
          ...(modelUsedPayload && {
            translation_model: modelUsedPayload,
          }),
        });

        queryClient.invalidateQueries({
          queryKey: [`${baseQueryKeyVideoDetails}`],
        });
      }
    } catch (error) {
      resetReactVirtualized();
      isTranslationProgressInProgress.current = false;
      const { serverResponse, detail } = extractServerErrorMessage(error);

      const errorMessages = ['translation not found'];

      const lowercasedErrors = errorMessages.map((msg) => msg.toLowerCase());

      if (
        lowercasedErrors.includes(serverResponse?.toLowerCase()) ||
        lowercasedErrors.includes(serverResponse) ||
        lowercasedErrors.includes(detail?.toLowerCase()) ||
        lowercasedErrors.includes(detail)
      ) {
        if (reprocess) {
          createTranslateForWordMatchCount({
            language,
            isWordCountMatchPayload: isMatchWordCountPayload,
            reprocess,
          });

          return {
            success: false,
          };
        }

        translateVideo({
          language,
          isWordCountMatchPayload: isMatchWordCountPayload,
          reprocess,
        });
      }
    }
  };

  return {
    handleGetTranslationProgress,
    showTranslatedSentences,
    postTranslate,
    docsQueueTranslate,
    getTranslations,
    showTranslatedTranscript,
    handleUpdateTimestamp,
    isUpdatingTimestamp,
    handleLanguageSelect,
    showTranslatedClosedCaption,
    createTranslateFile,
    handleGetTranslationTranscript,
    createTranslateForWordMatchCount,
    showTranslatedCloseCaption,
    showTranslatedParagraphs,
    showTranslatedSegments,
    handleGetMergeTranslatedId,
    handleUpdateParagraphById,
    handleUpdateSegmentsById,
    handleUpdateSentencesById,
  };
};

export default useTranslate;
