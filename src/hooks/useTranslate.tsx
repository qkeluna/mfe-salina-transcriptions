/* eslint-disable no-console */
/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
// import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
// import getUserTranslate from '@/dataServices/salina/getTranslate';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
// import { useState } from 'react';
import { useWebSocket } from '@/components/customs/Wrappers/WebsocketProvider';
import { useTranslateQuery } from '@/dataServices/salina/getTranslateQuery';
import { useIdiomServices } from '@/dataServices/salina/idiomsService';
import userTranslateRequestService from '@/dataServices/salina/postTranslate';
import { useUpdateTimestamp } from '@/dataServices/salina/updateTimestamp';
import { getVideoTranslationsIDB } from '@/lib/helpers/localforagehelper';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import {
  IDocumentsTranslateRequest,
  IDocumentsTranslateResponse,
} from '@/lib/typings/IDocumentsTranslate';
import { IUpdateTimestamp } from '@/lib/typings/ISalina';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';
// import { toastLang } from '@/lib/lang/toastLang';
// import { errorLang } from '@/lib/lang/errorLang';
import { useGeoInfo } from './useGeoInfo';
import { useReactVirtualizeHelpers } from './useReactVirtualizeHelpers';
import { useVideo } from './useVideo';

type TranslatePayloadType = {
  target_translation_iso_code: string;
  current_timestamp?: string;
  showLoading?: boolean;
};

const useTranslate = () => {
  // const { processed } = useChatWithVideo();

  const geoInfo = useGeoInfo();
  const [searchParams, setSearchParams] = useSearchParams();
  const { socket } = useWebSocket();

  const { getUserTranslate } = useTranslateQuery();

  const processId = searchParams.get('processId');

  const { getVideoDetails } = useVideo();
  const { videoDetails } = transcribeStore(['videoDetails']);
  const { updateTranslateTimestamp } = useUpdateTimestamp();
  const { mutateAsync: mutateUpdateTimestamp, isLoading: isUpdatingTimestamp } =
    useMutation(updateTranslateTimestamp);
  const { resetReactVirtualized } = useReactVirtualizeHelpers();
  const { userTranslateRequest, userTranslateDocsRequest } =
    userTranslateRequestService();
  const { getTranslatedSentence, transcriptAnalyzer } = useIdiomServices();
  const { setTranslatedSentencesDetails } = useIdiomsStore([
    'setTranslatedSentencesDetails',
  ]);

  const {
    setTranslatedBy,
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
    translationService,
  } = useTranslatedStore([
    'setTranslatedBy',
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
    'translationService',
  ]);

  const translatePayload = {
    transcribe_id: processId,
    origin_translation_iso_code:
      videoDetails?.transcript_detected_iso_code || 'en',
    target_translation_iso_code: translationTargetLanguage.value || 'en',
    translated_by: translationService,
  };

  const postTranslate = async (
    language: SelectedLanguage,
    selectedPlatform: string = 'gpt',
  ) => {
    // console.log('postTranslate called');

    const payload = {
      process_id: processId || videoDetails?._id,
      origin_translation_iso_code:
        videoDetails?.transcript_detected_iso_code || 'en',
      target_translation_iso_code: language.value || 'en',
      translated_by: selectedPlatform || 'gpt',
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
      // access_token: accessToken1,
    };

    // console.log(payload);
    try {
      //   setLoadingTranslation(true);
      const response = await userTranslateRequest(payload);

      const { data } = response;

      //   console.log({data})
      return data;
    } catch (err) {
      console.error(err);
      // return err;
    }
  };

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

  const getTranslations = async (
    language: SelectedLanguage,
    length?: number,
  ) => {
    const payload = {
      transcribe_id: processId,
      length,
      origin_translation_iso_code:
        videoDetails?.transcript_detected_iso_code || 'en',
      target_translation_iso_code: language.value,
      translated_by: translationService,
      // access_token: accessToken1,
    };
    // console.log({ payload });

    try {
      // setFetchingTranslations(true);

      const response = await getUserTranslate(payload);

      const { data } = response;

      // const extractedTranslations =
      //   response?.data?.[0]?.translated_timestamps || [];

      // console.log({ extractedTranslations });
      // if (extractedTranslations.length > 0) {
      //   setTranslations(extractedTranslations);
      // } else {
      //   await new Promise((resolve) => setTimeout(resolve, 8000));
      //   await fetchTranslations();
      // }

      return data;
    } catch (error) {
      console.error(error);
      // return error;
    }
  };

  const showTranslatedCloseCaption = async ({
    target_translation_iso_code,
  }: TranslatePayloadType) => {
    try {
      const response = await getUserTranslate({
        ...translatePayload,
        target_translation_iso_code,
      });

      const data = response.data[0];

      // await getVideoDetails();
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

  const showTranslatedSentences = async ({
    target_translation_iso_code,
    current_timestamp,
  }: TranslatePayloadType) => {
    try {
      const response = await getTranslatedSentence({
        current_timestamp: current_timestamp || '00:00:00.000',
        timestamp_min_range: 60,
        process_id: translatePayload.transcribe_id!,
        target_translation_iso_code,
        translated_by: translatePayload.translated_by,
      });

      if (response.data.transcribe_timestamps.length === 0) {
        transcriptAnalyzer({
          process_id: processId!,
          type: 'idiom',
          language_code: target_translation_iso_code,
          model: translatePayload.translated_by,
        });

        return;
      }

      // setIsTranslatingTranscript(false);
      // setTranslatedProgress(0);

      setTranslatedSentencesDetails(response.data.transcribe_timestamps);
    } catch (error) {
      console.error(error);

      return error;
    }
  };

  const showTranslatedTranscript = async ({
    target_translation_iso_code,
    // showLoading = true,
    callCC = true,
  }: TranslatePayloadType & { callCC?: boolean }) => {
    try {
      const response = await getUserTranslate({
        ...translatePayload,
        target_translation_iso_code,
        length: 30,
      });

      const progress = response.data[0]?.progress_bar;

      // setShowTranslatedData([]);

      // if (showLoading) {
      // }
      // setShowTranslatedCloseCaption([]);
      // setIsTranslatingTranscript(showLoading);

      if (progress === null) {
        setTimeout(() => {
          showTranslatedTranscript({ target_translation_iso_code });
        }, 1000);
        return;
      }

      if (progress === undefined) {
        setTranslatedProgress(response.data.progress_bar.percentDoneAsNumber);
        setTimeout(() => {
          showTranslatedTranscript({ target_translation_iso_code });
        }, 1000);

        return;
      }

      if (callCC) {
        await showTranslatedCloseCaption({ target_translation_iso_code });
      }

      await showTranslatedSentences({ target_translation_iso_code });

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

  const handleUpdateTimestamp = async (payload: IUpdateTimestamp) => {
    // const trimmedEditedValue = editInfo.text.trim();

    // if (trimmedEditedValue === decodedTranslatedText) {
    //   setIsEditing(false);
    //   return;
    // }

    mutateUpdateTimestamp(
      {
        ...payload,
        process_id: processId as string,
        translated_by: translationService,
        target_translation_iso_code: translationTargetLanguage.value,
      },
      {
        onSuccess: async () => {
          // const language = {
          //   label: selectedLanguageLabel || '',
          //   value: selectedLanguageValue || '',
          // };

          try {
            const response = await getTranslations(translationTargetLanguage);

            setShowTranslatedCloseCaption(response?.[0].translated_timestamps);
          } catch (error) {
            console.error(error);
            // const { message } = extractServerErrorMessage(error);
            // toast({
            //   variant: 'destructive',
            //   title: 'Something went wrong!',
            //   description: message || 'Translations error',
            // });
          }

          await getVideoDetails({ isChunking: true });
          // setIsEditing(false);

          // updateStateTimestamp(payload.segment_idx, payload);
        },
        onError: (error: any) => {
          console.error(error);
        },
      },
    );
  };

  const showTranslatedClosedCaption = async (language: SelectedLanguage) => {
    try {
      const response = await getUserTranslate({
        transcribe_id: processId,
        origin_translation_iso_code:
          videoDetails?.transcript_detected_iso_code || 'en',
        target_translation_iso_code: language.value,
        translated_by: translationService,
      });

      const data = response.data[0];

      setShowTranslatedCloseCaption([...data.translated_timestamps]);
    } catch (error) {
      console.error(error);
      // const { message } = extractServerErrorMessage(error);
      // toast({
      //   variant: 'destructive',
      //   title: 'Something went wrong!',
      //   description: message || 'Please wait for other translation to finished',
      // });
    }
  };

  const createTranslateFile = async (
    language: SelectedLanguage,
    setParsedCloseCaption: any,
  ) => {
    const payload = {
      process_id: processId || '',
      origin_translation_iso_code:
        videoDetails?.transcript_detected_iso_code || 'en',
      target_translation_iso_code: language.value || 'en',
      translated_by: translationService,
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
      // access_token: accessToken1,
    };
    try {
      const response = await userTranslateRequest(payload);

      const { data } = response;
      // console.log(data);
      socket.emit('join_room', data._id);

      setTranslatedSentencesDetails([]);
      setShowTranslatedCloseCaption([]);
      setShowTranslatedData([]);
      setIsTranslatingTranscript(true);
      setSelectedLanguageValue(language.value);
      setSelectedLanguageLabel(language.label);
      setTranslationTargetLanguage(language);
      // setTranslatedProgress(0);
      setHideTranslatedData(false);
      if (setParsedCloseCaption) {
        setParsedCloseCaption([]);
      }
    } catch (error) {
      console.error(error);
      // const { message, serverResponse } = extractServerErrorMessage(error);
      // toast({
      //   variant: 'destructive',
      //   title: 'Something went wrong',
      //   description:
      //     message ||
      //     serverResponse ||
      //     'Please wait for other translation to finished',
      // });
    }
  };

  const handleGetTranslationTranscript = async (
    language: SelectedLanguage,
    setParsedCloseCaption: any,
  ) => {
    try {
      setIsTranslatingTranscript(true);
      const response = await getUserTranslate({
        transcribe_id: processId,
        origin_translation_iso_code:
          videoDetails?.transcript_detected_iso_code || 'en',
        target_translation_iso_code: language.value,
        translated_by: translationService,
        length: 30,
      });

      const progress = response.data[0]?.progress_bar;

      if (progress === null) {
        setTimeout(() => {
          showTranslatedTranscript({
            target_translation_iso_code: language.value,
          });
        }, 1000);
        return;
      }

      if (progress === undefined) {
        setTranslatedProgress(response.data.progress_bar.percentDoneAsNumber);
        setTimeout(() => {
          showTranslatedTranscript({
            target_translation_iso_code: language.value,
          });
        }, 1000);

        return;
      }

      await showTranslatedClosedCaption(language);

      setTranslatedProgress(response.data[0].progress_bar.percentDoneAsNumber);
      setShowTranslatedData(response.data[0].translated_timestamps);
      setTranslatedBy(response.data[0].translations);
      setIsTranslatingTranscript(false);
      setTranslatedProgress(0);
    } catch (error) {
      const { serverResponse } = extractServerErrorMessage(error);

      if (serverResponse === 'not found') {
        createTranslateFile(language, setParsedCloseCaption);
      }

      // toast({
      //   variant: 'destructive',
      //   title: toastLang.error,
      //   description: message || serverResponse || errorLang.tryAgain,
      // });
    }
  };

  const handleLanguageSelect = async ({
    language,
    setParsedCloseCaption,
  }: {
    language: SelectedLanguage;
    setParsedCloseCaption: any;
  }) => {
    // setSelectedLanguage(language);
    // transcodedData.transcript?.filter((item) => item.language_code)[0]

    // const payload = {
    //   process_id: processId || '',
    //   origin_translation_iso_code:
    //     transcodedData.transcript?.[0].language_code || 'en',
    //   target_translation_iso_code: language.value || 'en',
    //   translated_by: selectedPlatform,
    //   logs_parameter: geoInfo
    //     ? {
    //         ip: geoInfo.ip,
    //         city: geoInfo.city,
    //         region: geoInfo.region,
    //         country: geoInfo.country,
    //         country_name: geoInfo.country_name,
    //         country_code: geoInfo.country_code,
    //         country_code_iso3: geoInfo.country_code_iso3,
    //         latitude: geoInfo.latitude,
    //         longitude: geoInfo.longitude,
    //       }
    //     : undefined,
    //   // access_token: accessToken1,
    // };

    setTranslationTargetLanguage(language);

    try {
      const persistedTranslation = await getVideoTranslationsIDB(
        processId || '',
        translationService,
        language.value,
      );

      console.log({ persistedTranslation });

      // console.log(
      //   persistedTranslation,
      //   processId || '',
      //   selectedPlatform,
      //   language.value,
      // );

      if (persistedTranslation) {
        // console.log(persistedTranslation);
        setSelectedLanguageValue(language.value);
        setSelectedLanguageLabel(language.label);
        setTranslationTargetLanguage(language);
        // setTranslatedProgress(0);
        setHideTranslatedData(false);
        if (setParsedCloseCaption) {
          setParsedCloseCaption(persistedTranslation);

          showTranslatedSentences({
            target_translation_iso_code: language.value,
          });

          setSearchParams(
            (prevParams) => {
              prevParams.set(
                'translationLanguage',
                language.value.toLocaleLowerCase(),
              );

              prevParams.set('translationService', translationService);
              return prevParams;
            },
            { replace: true },
          );

          resetReactVirtualized();
        }
      } else {
        handleGetTranslationTranscript(language, setParsedCloseCaption);

        // // setTranslatedProgress(0);
        setHideTranslatedData(false);

        resetReactVirtualized();

        setSearchParams(
          (prevParams) => {
            prevParams.set(
              'translationLanguage',
              language.value.toLocaleLowerCase(),
            );

            prevParams.set('translationService', translationService);
            return prevParams;
          },
          { replace: true },
        );

        // return data;
      }
    } catch (err) {
      // const { message, serverResponse } = extractServerErrorMessage(err);
      // toast({
      //   variant: 'destructive',
      //   title: 'Something went wrong',
      //   description:
      //     message ||
      //     serverResponse ||
      //     'Please wait for other translation to finished',
      // });

      console.error(err);
      // return err;
    }
  };

  return {
    showTranslatedSentences,
    postTranslate,
    docsQueueTranslate,
    getTranslations,
    showTranslatedTranscript,
    handleUpdateTimestamp,
    isUpdatingTimestamp,
    handleLanguageSelect,
  };
};

export default useTranslate;
