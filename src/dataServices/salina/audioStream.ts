import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IAudioStreamRequestPayload,
  IAudioStreamResponsePayload,
} from '@/lib/typings/IAudioStream';
import { SALINA } from '@/shared/endpoints/endpoints';

const { GET } = useAxios();

/**
 * Provides audio stream services.
 *
 * @returns {Object} An object containing audioStream and shareAudioStream functions.
 */
export const useAudioStreamService = () => {
  /**
   * Transforms the payload and retrieves audio stream data.
   *
   * @param {IAudioStreamRequestPayload} payload - The request payload for audio stream.
   * @returns {Promise<IAudioStreamResponsePayload>} The response data from the audio stream.
   */
  const audioStream = async (payload: IAudioStreamRequestPayload) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<IAudioStreamResponsePayload>({
      url: SALINA.TRANSCRIBE.AUDIO_STREAM,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Transforms the payload and shares audio stream data.
   *
   * @param {Object} payload - The request payload containing the token.
   * @param {string} payload.token - The token for sharing the audio stream.
   * @returns {Promise<IAudioStreamResponsePayload>} The response data from the shared audio stream.
   */
  const shareAudioStream = async (payload: { token: string }) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<IAudioStreamResponsePayload>({
      url: SALINA.TRANSCRIBE.SHARE_AUDIO_STREAM,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  return {
    audioStream,
    shareAudioStream,
  };
};
