/* eslint-disable @typescript-eslint/return-await */
import {
  IVideo,
  IVideoDataDB,
  IVideoTranscriptionDB,
  IWaveform,
  TranscriptionType,
} from '@/zustand/stores/videoStore';
import localforagemain from 'localforage';
import {
  TranscribeSegment,
  TranscribeSentence,
  TranscriptByParagraphs,
} from '../typings/salinaV2/ISalinaTranscribe';
import { SelectedLanguage } from '../typings/ISelectedLanguage';

/**
 * Persist video data in localForage.
 * @param {string} stname - The store name for localForage.
 * @param {string} processId - The unique identifier for the video data.
 * @param {IVideo} videodata - The video data to be stored.
 * @returns {Promise<IVideo>} The stored video data.
 */
async function persistVideoData(
  stname: string,
  processId: string,
  videodata: IVideo,
) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: stname });
  return await localforage.setItem(processId, videodata).then(async () => {
    return await localforage.getItem(processId).then((value: any) => {
      return value;
    });
  });
}

/**
 * Retrieve video data from localForage.
 * @param {string} stname - The store name for localForage.
 * @param {string} processId - The unique identifier for the video data.
 * @returns {Promise<IVideo>} The retrieved video data.
 */
async function getVideoData(stname: string, processId: string) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: stname });
  return await localforage.getItem(processId).then((value: any) => {
    return value as IVideo;
  });
}

/**
 * Retrieve video translations from localForage.
 * @param {string} processId - The unique identifier for the video data.
 * @param {string | 'all'} service - The service to filter translations.
 * @param {string | 'all'} language - The language to filter translations.
 * @returns {Promise<any>} The retrieved translations.
 */
async function getVideoTranslations(
  processId: string,
  service: string | 'all',
  language: string | 'all',
) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'files' });
  return await localforage.getItem(processId).then((v: any) => {
    const value = v as any;
    if (value) {
      if (service !== 'all') {
        const translationsObject = value.translations || {};
        const filteredService = translationsObject[service];

        if (filteredService) {
          if (language !== 'all') {
            const filteredLanguage = filteredService[language];

            if (filteredLanguage) {
              return filteredLanguage;
            }

            return null;
          }

          return filteredService;
        }

        return null;
      }

      return value.translations || {};
    }

    return null;
  });
}

/**
 * Persist video translation in localForage.
 * @param {string} processId - The unique identifier for the video data.
 * @param {string} service - The service associated with the translation.
 * @param {string} language - The language of the translation.
 * @param {any[]} translation - The translation data to be stored.
 * @returns {Promise<any>} The updated video data.
 */
async function persistVideoTranslation(
  processId: string,
  service: string,
  language: string,
  translation: any[],
) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'files' });
  const savedTranslationServices =
    (await getVideoTranslations(processId, 'all', 'all')) || {};
  const savedTranslationsUnderService =
    (await getVideoTranslations(processId, service, 'all')) || {};

  const finalTranslationCompilation = savedTranslationsUnderService;
  finalTranslationCompilation[language] = translation;

  const finalServiceCompilation = savedTranslationServices;
  finalServiceCompilation.translations = {};
  finalServiceCompilation.translations[service] = finalTranslationCompilation;

  const finalVideoData = await getVideoData('files', processId);
  const finalVideoTranslations = finalVideoData.translations || {};
  finalVideoData.translations = {
    ...finalVideoTranslations,
    ...finalServiceCompilation.translations,
  };

  return await localforage.setItem(processId, finalVideoData).then(async () => {
    return await localforage.getItem(processId).then((value: any) => {
      return value;
    });
  });
}

// NEW WORKFLOW

/**
 * Retrieve video data from the metadata store in localForage.
 * @param {string} processId - The unique identifier for the video data.
 * @returns {Promise<any>} The retrieved video data.
 */
const getVideoDataIDB = async (processId: string) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'metadata' });
  return await localforage.getItem(processId).then((value: any) => {
    return value;
  });
};

/**
 * Persist video data in the metadata store of localForage.
 * @param {string} processId - The unique identifier for the video data.
 * @param {IVideoDataDB} videodata - The video data to be stored.
 * @returns {Promise<IVideoDataDB>} The stored video data.
 */
const persistVideoDataIDB = async (
  processId: string,
  videodata: IVideoDataDB,
) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'metadata' });
  return await localforage.setItem(processId, videodata).then(async () => {
    return await localforage.getItem(processId).then((value: any) => {
      return value;
    });
  });
};

/**
 * Retrieve video data in base64 format from localForage.
 * @param {string} processId - The unique identifier for the video data.
 * @returns {Promise<any>} The retrieved base64 video data.
 */
const getVideoBase64IDB = async (processId: string) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'videos' });
  return await localforage.getItem(processId).then((value: any) => {
    return value;
  });
};

/**
 * Persist video data in base64 format in localForage.
 * @param {string} processId - The unique identifier for the video data.
 * @param {string | ArrayBuffer | Blob} video_base64 - The base64 video data to be stored.
 * @returns {Promise<any>} The stored base64 video data.
 */
const persistVideoBase64IDB = async (
  processId: string,
  video_base64: string | ArrayBuffer | Blob,
) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'videos' });
  return await localforage.setItem(processId, video_base64).then(async () => {
    return await localforage.getItem(processId).then((value: any) => {
      return value;
    });
  });
};

/**
 * Retrieve audio data in base64 format from localForage.
 * @param {string} processId - The unique identifier for the audio data.
 * @returns {Promise<any>} The retrieved base64 audio data.
 */
const getAudioBase64IDB = async (processId: string) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'audios' });
  return await localforage.getItem(processId).then((value: any) => {
    return value;
  });
};

/**
 * Persist audio data in base64 format in localForage.
 * @param {string} processId - The unique identifier for the audio data.
 * @param {string | ArrayBuffer | Blob} audio_base64 - The base64 audio data to be stored.
 * @returns {Promise<any>} The stored base64 audio data.
 */
const persistAudioBase64IDB = async (
  processId: string,
  audio_base64: string | ArrayBuffer | Blob,
) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'audios' });
  return await localforage.setItem(processId, audio_base64).then(async () => {
    return await localforage.getItem(processId).then((value: any) => {
      return value;
    });
  });
};

/**
 * Retrieve waveform data from localForage.
 * @param {string} processId - The unique identifier for the waveform data.
 * @returns {Promise<IWaveform>} The retrieved waveform data.
 */
const getWaveFormIDB = async (processId: string) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'waveforms' });
  return await localforage.getItem(processId).then((value: any) => {
    return value;
  });
};

/**
 * Persist waveform data in localForage.
 * @param {string} processId - The unique identifier for the waveform data.
 * @param {IWaveform} waveform - The waveform data to be stored.
 * @returns {Promise<any>} The stored waveform data.
 */
const persistWaveFormIDB = async (processId: string, waveform: IWaveform) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'waveforms' });
  return await localforage.setItem(processId, waveform).then(async () => {
    return await localforage.getItem(processId).then((value: any) => {
      return value;
    });
  });
};

/**
 * Retrieve video translations from the translations store in localForage.
 * @param {string} processId - The unique identifier for the video data.
 * @param {string | 'all'} service - The service to filter translations.
 * @param {string | 'all'} language - The language to filter translations.
 * @returns {Promise<any>} The retrieved translations.
 */
async function getVideoTranslationsIDB(
  processId: string,
  service: string | 'all',
  language: string | 'all',
  type?: 'paragraph' | 'sentence' | 'close_caption',
) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });

  // const typeStore =
  //   type === 'sentence' ? 'translation_sentences' : 'translations';

  let typeStore = 'translations';

  if (type === 'sentence') {
    typeStore = 'translation_sentences';
  }

  if (type === 'close_caption') {
    typeStore = 'translation_close_captions';
  }

  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: typeStore });
  return await localforage.getItem(processId).then((v: any) => {
    const value = v as any;
    if (value) {
      if (service !== 'all') {
        const translationsObject = value || {};
        const filteredService = translationsObject.translations[service];

        if (filteredService) {
          if (language !== 'all') {
            const filteredLanguage = filteredService[language];

            if (filteredLanguage) {
              return filteredLanguage;
            }

            return null;
          }

          return filteredService;
        }

        return null;
      }

      return value || {};
    }

    return null;
  });
}

/**
 * Persist video translation in the translations store of localForage.
 * @param {string} processId - The unique identifier for the video data.
 * @param {string} service - The service associated with the translation.
 * @param {string} language - The language of the translation.
 * @param {any[]} translation - The translation data to be stored.
 * @returns {Promise<any>} The updated video data.
 */
async function persistVideoTranslationIDB(
  processId: string,
  service: string,
  language: string,
  translation: any[],
  type?: 'paragraph' | 'sentence' | 'close_caption',
) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });

  let typeStore = 'translations';

  if (type === 'sentence') {
    typeStore = 'translation_sentences';
  }

  if (type === 'close_caption') {
    typeStore = 'translation_close_captions';
  }

  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: typeStore });
  const savedTranslationServices =
    (await getVideoTranslationsIDB(processId, 'all', 'all', type)) || {};
  // const savedTranslationsUnderService =
  //   (await getVideoTranslationsIDB(processId, service, 'all')) || {};

  // const finalTranslationCompilation = await savedTranslationsUnderService;
  // finalTranslationCompilation[language] = translation;

  // const finalServiceCompilation = await savedTranslationServices;
  // finalServiceCompilation.translations = {};
  // finalServiceCompilation.translations[service] =
  //   await finalTranslationCompilation;

  const combinedAllTranslation = {
    translations: {
      ...savedTranslationServices.translations,
      [service]: {
        ...savedTranslationServices.translations?.[service], // Retain existing service data
        [language]: translation, // Add or update the specific language
      },
    },
  };

  // if (!savedTranslationServices.translations?.[service]) {
  //   combinedAllTranslation.translations[service] = {
  //     [language]: translation,
  //   };
  // }

  return await localforage
    .setItem(processId, combinedAllTranslation)
    .then(async () => {
      return await localforage.getItem(processId).then((value: any) => {
        return value;
      });
    });
}

/**
 * Retrieve video transcript from localForage.
 * @param {string} processId - The unique identifier for the video transcript.
 * @returns {Promise<any>} The retrieved video transcript.
 */
const getVideoTranscriptIDB = async (processId: string) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'transcriptions' });
  return await localforage.getItem(processId).then((value: any) => {
    return value;
  });
};

/**
 * Retrieve video transcript from localForage.
 * @param {string} processId - The unique identifier for the video transcript.
 * @returns {Promise<any>} The retrieved video transcript.
 */
const getVideoTranscriptCloseCaptionIDB = async (processId: string) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'close_captions' });
  return await localforage.getItem(processId).then((value: any) => {
    return value;
  });
};

/**
 * Persist video transcript in localForage.
 * @param {string} processId - The unique identifier for the video transcript.
 * @param {boolean | null} isComplete - Indicates if the transcript is complete.
 * @param {number} currentPage - The current page number of the transcript.
 * @param {TranscribeSegment[]} transcript - The transcript data to be stored.
 * @returns {Promise<any>} The updated video transcript.
 */
async function persistVideoTranscriptCloseCaptionIDB(
  processId: string,
  isComplete: boolean | null,
  currentPage: number,
  transcript: TranscribeSegment[],
) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'close_captions' });
  const currentVideoTranscript: IVideoTranscriptionDB =
    await getVideoTranscriptCloseCaptionIDB(processId);
  return await localforage
    .setItem(processId, {
      isComplete:
        isComplete !== null ? isComplete : currentVideoTranscript.isComplete,
      numberpagescached: currentPage,
      data: transcript,
    })
    .then(async () => {
      return await localforage.getItem(processId).then((value: any) => {
        return value;
      });
    });
}

/**
 * Retrieve sentences from localForage.
 * @param {string} processId - The unique identifier for the video transcript.
 * @returns {Promise<any>} The retrieved sentences.
 */
const getVideoTranscriptSentencesIDB = async (processId: string) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'sentences' });
  return await localforage.getItem(processId).then((value: any) => {
    return value;
  });
};

/**
 * Persist sentences in localForage.
 * @param {string} processId - The unique identifier for the video transcript.
 * @param {boolean | null} isComplete - Indicates if the sentences are complete.
 * @param {number} currentPage - The current page number of the sentences.
 * @param {TranscribeSegment[]} sentences - The sentences data to be stored.
 * @returns {Promise<any>} The updated video sentences.
 */
async function persistVideoTranscriptSentencesIDB(
  processId: string,
  isComplete: boolean | null,
  currentPage: number,
  sentences: TranscribeSentence[],
) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'sentences' });
  const currentVideoTranscript: IVideoTranscriptionDB =
    await getVideoTranscriptSentencesIDB(processId);
  return await localforage
    .setItem(processId, {
      isComplete:
        isComplete !== null ? isComplete : currentVideoTranscript.isComplete,
      numberpagescached: currentPage,
      data: sentences,
    })
    .then(async () => {
      return await localforage.getItem(processId).then((value: any) => {
        return value;
      });
    });
}

/**
 * Persist video transcript in localForage.
 * @param {string} processId - The unique identifier for the video transcript.
 * @param {boolean | null} isComplete - Indicates if the transcript is complete.
 * @param {number} currentPage - The current page number of the transcript.
 * @param {TranscriptionType[]} transcript - The transcript data to be stored.
 * @returns {Promise<any>} The updated video transcript.
 */
async function persistVideoTranscriptIDB(
  processId: string,
  isComplete: boolean | null,
  currentPage: number,
  transcript: TranscriptionType[],
) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'transcriptions' });
  const currentVideoTranscript: IVideoTranscriptionDB =
    await getVideoTranscriptIDB(processId);
  return await localforage
    .setItem(processId, {
      isComplete:
        isComplete !== null ? isComplete : currentVideoTranscript.isComplete,
      numberpagescached: currentPage,
      data: transcript,
    })
    .then(async () => {
      return await localforage.getItem(processId).then((value: any) => {
        return value;
      });
    });
}

/**
 * Persist video transcript in localForage.
 * @param {string} processId - The unique identifier for the video transcript.
 * @param {boolean | null} isComplete - Indicates if the transcript is complete.
 * @param {number} currentPage - The current page number of the transcript.
 * @param {TranscriptByParagraphs[]} transcript - The transcript data to be stored.
 * @returns {Promise<any>} The updated video transcript.
 */
async function persistVideoTranscriptParagraphsIDB(
  processId: string,
  isComplete: boolean | null,
  currentPage: number,
  transcript: TranscriptByParagraphs[],
) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'transcriptions' });
  const currentVideoTranscript: IVideoTranscriptionDB =
    await getVideoTranscriptIDB(processId);
  return await localforage
    .setItem(processId, {
      isComplete:
        isComplete !== null ? isComplete : currentVideoTranscript.isComplete,
      numberpagescached: currentPage,
      data: transcript,
    })
    .then(async () => {
      return await localforage.getItem(processId).then((value: any) => {
        return value;
      });
    });
}

/**
 * Retrieve video summary from localForage.
 * @param {string} processId - The unique identifier for the video summary.
 * @returns {Promise<any>} The retrieved video summary.
 */
const getVideoSummaryIDB = async (processId: string) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'summaries' });
  return await localforage.getItem(processId).then((value: any) => {
    return value;
  });
};

/**
 * Persist video summary in localForage.
 * @param {string} processId - The unique identifier for the video summary.
 * @param {string} video_summary - The summary data to be stored.
 * @returns {Promise<any>} The stored video summary.
 */
async function persistVideoSummaryIDB(
  processId: string,
  video_summary: string,
) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'summaries' });
  return await localforage.setItem(processId, video_summary).then(async () => {
    return await localforage.getItem(processId).then((value: any) => {
      return value;
    });
  });
}

/**
 * Retrieve video thumbnail from localForage.
 * @param {string} processId - The unique identifier for the video thumbnail.
 * @returns {Promise<any>} The retrieved video thumbnail.
 */
const getVideoThumnailIDB = async (processId: string) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'thumbnails' });
  return await localforage.getItem(processId).then((value: any) => {
    return value;
  });
};

/**
 * Persist video thumbnail in localForage.
 * @param {string} processId - The unique identifier for the video thumbnail.
 * @param {string} thumbnail - The thumbnail data to be stored.
 * @returns {Promise<any>} The stored video thumbnail.
 */
async function persistVideoThumbnailIDB(processId: string, thumbnail: string) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'thumbnails' });
  return await localforage.setItem(processId, thumbnail).then(async () => {
    return await localforage.getItem(processId).then((value: any) => {
      return value;
    });
  });
}

/**
 * Remove video translation from localForage.
 * @param {string} processId - The unique identifier for the video data.
 * @param {string} selectedPlatform - The platform of the translation.
 * @param {string} translationLanguage - The language of the translation.
 * @param {SelectedLanguage} translationTargetLanguage - The target language of the translation.
 */
async function removeVideoTranslationIDB(
  processId: string,
  selectedPlatform: string,
  translationLanguage: string,
  translationTargetLanguage: SelectedLanguage,
  type?: 'paragraph' | 'sentence' | 'close_caption',
) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });

  let typeStore = 'translations';

  if (type === 'sentence') {
    typeStore = 'translation_sentences';
  }

  if (type === 'close_caption') {
    typeStore = 'translation_close_captions';
  }

  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: typeStore });

  const currentTranslationData = (await localforage.getItem(processId)) as any;

  if (currentTranslationData) {
    const updatedTranslations = {
      ...currentTranslationData.translations,
    };

    // Iterate through all keys and remove ones that don't match current language
    Object.keys(updatedTranslations).forEach((service) => {
      if (service === selectedPlatform) {
        // Keep only the current language for this service
        const languages = { ...updatedTranslations[service] };
        Object.keys(languages).forEach((lang) => {
          if (
            lang !== (translationLanguage || translationTargetLanguage.label)
          ) {
            delete languages[lang];
          }
        });
        updatedTranslations[service] = languages;
      } else {
        delete updatedTranslations[service];
      }
    });

    await localforage.setItem(processId || '', {
      ...currentTranslationData,
      translations: updatedTranslations,
    });
  }
}

export {
  getAudioBase64IDB,
  getVideoBase64IDB,
  getVideoData,
  getVideoDataIDB,
  getVideoSummaryIDB,
  getVideoThumnailIDB,
  getVideoTranscriptCloseCaptionIDB,
  getVideoTranscriptIDB,
  getVideoTranscriptSentencesIDB,
  getVideoTranslations,
  getVideoTranslationsIDB,
  getWaveFormIDB,
  persistAudioBase64IDB,
  persistVideoBase64IDB,
  persistVideoData,
  persistVideoDataIDB,
  persistVideoSummaryIDB,
  persistVideoThumbnailIDB,
  persistVideoTranscriptCloseCaptionIDB,
  persistVideoTranscriptIDB,
  removeVideoTranslationIDB,
  persistVideoTranscriptParagraphsIDB,
  persistVideoTranscriptSentencesIDB,
  persistVideoTranslation,
  persistVideoTranslationIDB,
  persistWaveFormIDB,
};
