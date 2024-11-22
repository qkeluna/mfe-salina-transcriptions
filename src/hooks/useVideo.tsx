import getFileLinksService from '@/dataServices/salina/getFileLink';
import userVideoInfoService from '@/dataServices/salina/getVideoInfo';
import { TRANSCRIPT_YT } from '@/lib/constants';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { ITranscribeSchema } from '@/lib/typings/ISalina';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';

type GetVideoDetailsProps = {
  processId?: string;
  isChunking?: boolean;
};

/**
 * Manages video details and transcription retrieval.
 *
 * @returns {Object} Functions to get transcript and video details, and loading state.
 */
export const useVideo = () => {
  const { userVideoInfo } = userVideoInfoService();
  const { getFileLinks } = getFileLinksService();
  const { mutateAsync, isLoading } = useMutation(userVideoInfo);
  const [searchParams] = useSearchParams();
  const id = searchParams.get('processId');
  const {
    setTranscriptDetails,
    videoLink,
    setVideoLink,
    setVideoDetails,
    setCloseCaptionDetails,
    currentTimestamp,
  } = transcribeStore([
    'setTranscriptDetails',
    'videoLink',
    'setVideoLink',
    'setVideoDetails',
    'setCloseCaptionDetails',
    'currentTimestamp',
  ]);

  /**
   * Constructs the payload for fetching video details.
   *
   * @param {Object} params - Parameters for the payload.
   * @param {boolean} params.isChunking - Indicates if chunking is used.
   * @param {string} params.processId - The process ID for the video.
   * @returns {Object} The payload for the video details request.
   */
  const getVideoDetailsPayload = ({
    isChunking,
    processId,
  }: GetVideoDetailsProps) => {
    const payload = {
      _id: id! || processId,
    };

    if (!isChunking) {
      return payload;
    }

    return {
      ...payload,
      current_timestamp: currentTimestamp, // 00:00:00.000
      timestamp_min_range: 2,
    };
  };

  /**
   * Retrieves the transcript for the video.
   *
   * @param {number} [length] - The length of the transcript to retrieve.
   */
  const getTranscript = async (length?: number) => {
    const payload = {
      _id: id!,
      length,
    };

    try {
      const response = await mutateAsync(payload);
      const { data } = response;

      const transcription: ITranscribeSchema = data[0];
      if (!length) {
        // @ts-ignore
        setCloseCaptionDetails(transcription?.transcribe_timestamps!);
      }

      if (length) {
        setTranscriptDetails(transcription?.transcribe_timestamps);
      }
    } catch (error) {
      console.error(error);
    }
  };

  /**
   * Fetches video details based on the provided parameters.
   *
   * @param {Object} [props] - Optional parameters for fetching video details.
   * @param {boolean} [props.isChunking] - Indicates if chunking is used.
   * @param {string} [props.processId] - The process ID for the video.
   */
  const getVideoDetails = async (props?: GetVideoDetailsProps) => {
    const isChunking = props?.isChunking;
    const processId = props?.processId;

    const payload = getVideoDetailsPayload({ isChunking, processId });

    try {
      const response = await mutateAsync(payload);
      const { data } = response;

      const transcription: ITranscribeSchema = data[0];

      if (!isChunking) {
        if (transcription.file_type === TRANSCRIPT_YT) {
          if (transcription.video_source !== videoLink) {
            setVideoLink(transcription.video_source);
          }
        } else {
          const videoLinkResponse = await getFileLinks({ process_id: id! });

          if (
            videoLinkResponse.data[0].stream_video_url !== videoLink &&
            videoLink === ''
          ) {
            setVideoLink(videoLinkResponse.data[0].stream_video_url);
          }
          if (videoLink === '')
            setVideoLink(videoLinkResponse.data[0].stream_video_url);
        }
        setVideoDetails(transcription);
        // @ts-ignore
        setCloseCaptionDetails(transcription?.transcribe_timestamps!);
      } else {
        setVideoDetails(transcription);
        // @ts-ignore
        setCloseCaptionDetails(transcription?.transcribe_timestamps!);
      }
    } catch (error) {
      const { message } = extractServerErrorMessage(error);

      if (message === 'not found') {
        getVideoDetails(props);
        return;
      }

      console.error(error);
    }
  };

  const isVideoDetailsLoading = isLoading;

  return {
    getTranscript,
    getVideoDetails,
    isVideoDetailsLoading,
  };
};
