/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { toast } from '@/components/ui/use-toast';
import { MAX_LANG_PER_COL } from '@/lib/constants';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import React from 'react';
// import { useSieveSupportedLanguages } from '@/dataServices/salina/getSieveCountries';
// import { toTitleCase } from '@/lib/helpers/toTitleCase';
// import { useYandexCountries } from '@/dataServices/salina/getYandexCountries';
import useTranslate from '@/hooks/useTranslate';
// import { socket } from '@/socket';
import { useSupportedLanguageStore } from '@/zustand/stores/languageStore';
import { IProgressiveTranslation } from '@/zustand/stores/videoStore';
import RenderColumn from './RenderColumn';

interface LanguageDropdownProps {
  languageOptions: SelectedLanguage[];
  setParsedCloseCaption?: (value: IProgressiveTranslation[]) => void;
  isVideo?: boolean;
}

const LanguageDropdown: React.FC<LanguageDropdownProps> = ({
  languageOptions,
  setParsedCloseCaption,
  isVideo,
  // handleOpenDropdown,
}) => {
  // const { userTranslateRequest } = userTranslateRequestService();
  // const { videoDetails } = transcribeStore(['videoDetails']);
  // const { getUserTranslate } = useTranslateQuery();
  // const { socket } = useWebSocket();
  const { supportedLanguages } = useSupportedLanguageStore();

  const {
    // showTranslatedSentences,
    // showTranslatedTranscript,
    handleLanguageSelect,
  } = useTranslate();

  // const { logsParameter: geoInfo } = useLogStore();
  // const { transcodedData } = useVideoStore();

  // const [searchParams, setSearchParams] = useSearchParams();
  // const processId = searchParams.get('processId');
  // const translationLanguage = searchParams.get('translationLanguage');

  // const { setTranslatedSentencesDetails } = useIdiomsStore([
  //   'setTranslatedSentencesDetails',
  // ]);

  const { selectedPlatform } = useTranslatedStore(['selectedPlatform']);

  // const createTranslateFile = async (language: SelectedLanguage) => {
  //   const payload = {
  //     process_id: processId || '',
  //     origin_translation_iso_code:
  //       videoDetails?.transcript_detected_iso_code || 'en',
  //     target_translation_iso_code: language.value || 'en',
  //     translated_by: selectedPlatform,
  //     logs_parameter: geoInfo
  //       ? {
  //           ip: geoInfo.ip,
  //           city: geoInfo.city,
  //           region: geoInfo.region,
  //           country: geoInfo.country,
  //           country_name: geoInfo.country_name,
  //           country_code: geoInfo.country_code,
  //           country_code_iso3: geoInfo.country_code_iso3,
  //           latitude: geoInfo.latitude,
  //           longitude: geoInfo.longitude,
  //         }
  //       : undefined,
  //     // access_token: accessToken1,
  //   };
  //   try {
  //     const response = await userTranslateRequest(payload);

  //     const { data } = response;
  //     // console.log(data);
  //     socket.emit('join_room', data._id);

  //     setTranslatedSentencesDetails([]);
  //     setShowTranslatedCloseCaption([]);
  //     setShowTranslatedData([]);
  //     setIsTranslatingTranscript(true);
  //     setSelectedLanguageValue(language.value);
  //     setSelectedLanguageLabel(language.label);
  //     setTranslationTargetLanguage(language);
  //     // setTranslatedProgress(0);
  //     setHideTranslatedData(false);
  //     if (setParsedCloseCaption) {
  //       setParsedCloseCaption([]);
  //     }
  //   } catch (error) {
  //     const { message, serverResponse } = extractServerErrorMessage(error);
  //     toast({
  //       variant: 'destructive',
  //       title: 'Something went wrong',
  //       description:
  //         message ||
  //         serverResponse ||
  //         'Please wait for other translation to finished',
  //     });
  //   }
  // };

  // const showTranslatedCloseCaption = async (language: SelectedLanguage) => {
  //   try {
  //     const response = await getUserTranslate({
  //       transcribe_id: processId,
  //       origin_translation_iso_code:
  //         videoDetails?.transcript_detected_iso_code || 'en',
  //       target_translation_iso_code: language.value,
  //       translated_by: selectedPlatform,
  //     });

  //     const data = response.data[0];

  //     setShowTranslatedCloseCaption([...data.translated_timestamps]);
  //   } catch (error) {
  //     const { message } = extractServerErrorMessage(error);
  //     toast({
  //       variant: 'destructive',
  //       title: 'Something went wrong!',
  //       description: message || 'Please wait for other translation to finished',
  //     });
  //   }
  // };

  // const handleGetTranslationTranscript = async (language: SelectedLanguage) => {
  //   try {
  //     const response = await getUserTranslate({
  //       transcribe_id: processId,
  //       origin_translation_iso_code:
  //         videoDetails?.transcript_detected_iso_code || 'en',
  //       target_translation_iso_code: language.value,
  //       translated_by: selectedPlatform,
  //       length: 30,
  //     });

  //     const progress = response.data[0]?.progress_bar;

  //     if (progress === null) {
  //       setTimeout(() => {
  //         showTranslatedTranscript({
  //           target_translation_iso_code: language.value,
  //         });
  //       }, 1000);
  //       return;
  //     }

  //     if (progress === undefined) {
  //       setTranslatedProgress(response.data.progress_bar.percentDoneAsNumber);
  //       setTimeout(() => {
  //         showTranslatedTranscript({
  //           target_translation_iso_code: language.value,
  //         });
  //       }, 1000);

  //       return;
  //     }

  //     await showTranslatedCloseCaption(language);

  //     setTranslatedProgress(response.data[0].progress_bar.percentDoneAsNumber);
  //     setShowTranslatedData(response.data[0].translated_timestamps);
  //     setTranslatedBy(response.data[0].translations);
  //     setIsTranslatingTranscript(false);
  //     setTranslatedProgress(0);
  //   } catch (error) {
  //     const { message, serverResponse } = extractServerErrorMessage(error);

  //     if (serverResponse === 'not found') {
  //       createTranslateFile(language);
  //       return;
  //     }

  //     toast({
  //       variant: 'destructive',
  //       title: toastLang.error,
  //       description: message || serverResponse || errorLang.tryAgain,
  //     });
  //   }
  // };

  // const handleLanguageSelect = async (language: SelectedLanguage) => {
  //   // setSelectedLanguage(language);
  //   // transcodedData.transcript?.filter((item) => item.language_code)[0]

  //   // const payload = {
  //   //   process_id: processId || '',
  //   //   origin_translation_iso_code:
  //   //     transcodedData.transcript?.[0].language_code || 'en',
  //   //   target_translation_iso_code: language.value || 'en',
  //   //   translated_by: selectedPlatform,
  //   //   logs_parameter: geoInfo
  //   //     ? {
  //   //         ip: geoInfo.ip,
  //   //         city: geoInfo.city,
  //   //         region: geoInfo.region,
  //   //         country: geoInfo.country,
  //   //         country_name: geoInfo.country_name,
  //   //         country_code: geoInfo.country_code,
  //   //         country_code_iso3: geoInfo.country_code_iso3,
  //   //         latitude: geoInfo.latitude,
  //   //         longitude: geoInfo.longitude,
  //   //       }
  //   //     : undefined,
  //   //   // access_token: accessToken1,
  //   // };

  //   try {
  //     const persistedTranslation = await getVideoTranslationsIDB(
  //       processId || '',
  //       selectedPlatform,
  //       language.value,
  //     );

  //     // console.log(
  //     //   persistedTranslation,
  //     //   processId || '',
  //     //   selectedPlatform,
  //     //   language.value,
  //     // );

  //     if (persistedTranslation) {
  //       // console.log(persistedTranslation);
  //       setSelectedLanguageValue(language.value);
  //       setSelectedLanguageLabel(language.label);
  //       setTranslationTargetLanguage(language);
  //       // setTranslatedProgress(0);
  //       setHideTranslatedData(false);
  //       if (setParsedCloseCaption) {
  //         setParsedCloseCaption(persistedTranslation);

  //         showTranslatedSentences({
  //           target_translation_iso_code: language.value,
  //         });

  //         setSearchParams(
  //           (prevParams) => {
  //             prevParams.set(
  //               'translationLanguage',
  //               language.value.toLocaleLowerCase(),
  //             );

  //             prevParams.set(
  //               'translationService',
  //               selectedPlatform.toLocaleLowerCase(),
  //             );
  //             return prevParams;
  //           },
  //           { replace: true },
  //         );
  //       }
  //     } else {
  //       handleGetTranslationTranscript(language);
  //       // const response = await userTranslateRequest(payload);

  //       // const { data } = response;
  //       // // console.log(data);
  //       // socket.emit('join_room', data._id);

  //       // setTranslatedSentencesDetails([]);
  //       // setShowTranslatedCloseCaption([]);
  //       // setShowTranslatedData([]);
  //       // setIsTranslatingTranscript(true);
  //       // setSelectedLanguageValue(language.value);
  //       // setSelectedLanguageLabel(language.label);
  //       setTranslationTargetLanguage(language);
  //       // // setTranslatedProgress(0);
  //       setHideTranslatedData(false);
  //       // if (setParsedCloseCaption) {
  //       //   setParsedCloseCaption([]);
  //       // }

  //       // showTranslatedSentences({
  //       //   target_translation_iso_code: language.value,
  //       // });

  //       //   console.log({data})

  //       setSearchParams(
  //         (prevParams) => {
  //           prevParams.set(
  //             'translationLanguage',
  //             language.value.toLocaleLowerCase(),
  //           );

  //           prevParams.set(
  //             'translationService',
  //             selectedPlatform.toLocaleLowerCase(),
  //           );
  //           return prevParams;
  //         },
  //         { replace: true },
  //       );

  //       // return data;
  //     }
  //   } catch (err) {
  //     const { message, serverResponse } = extractServerErrorMessage(err);
  //     toast({
  //       variant: 'destructive',
  //       title: 'Something went wrong',
  //       description:
  //         message ||
  //         serverResponse ||
  //         'Please wait for other translation to finished',
  //     });
  //     // return err;
  //   }
  // };

  const calculateColumns = () => {
    const totalLanguages = languageOptions.length;
    const columns = Math.ceil(totalLanguages / MAX_LANG_PER_COL);
    return columns;
  };

  const renderLanguages = (platform: string) => {
    switch (platform) {
      case 'sieve':
        if (supportedLanguages.sieve.length === 0) {
          toast({
            variant: 'destructive',
            title: 'Something went wrong!',
            description: 'error seive languages',
          });
          return [];
        }

        return supportedLanguages.sieve;
        break;
      case 'yandex':
        if (supportedLanguages.yandex.length === 0) {
          toast({
            variant: 'destructive',
            title: 'Something went wrong!',
            description: 'error yandex languages',
          });
          return [];
        }

        return supportedLanguages.yandex;
        break;
      default:
        return languageOptions;
        break;
    }
  };

  const handleLanguageSelectWrapper = (language: SelectedLanguage) => {
    handleLanguageSelect({
      language,
      setParsedCloseCaption,
    });
  };

  return (
    <div className="flex flex-col gap-3 p-2 seletTranslationsLanguageDropdown py-[1rem]">
      {/* <div className="flex">
        <TranslateTopNav />
      </div> */}
      <div className="flex w-full">
        <RenderColumn
          isVideo={isVideo}
          languageOptions={renderLanguages(selectedPlatform)}
          // selectedLanguage1={selectedLanguage}
          handleLanguageSelect={handleLanguageSelectWrapper}
          columns={calculateColumns()}
          // handleOpenDropdown={handleOpenDropdown}
        />
      </div>
    </div>
  );
};

export default LanguageDropdown;
