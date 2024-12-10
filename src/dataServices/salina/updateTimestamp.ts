import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { IUpdateTimestamp, IUpdateSegment } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useMutation } from 'react-query';

type AddSegmentPayloadType = {
  process_id: string;
  timestamp_start: string;
  timestamp_end: string;
  segment_idx: number;
  timestamp_text: string;
};

const { POST, DELETE } = useAxios();

/**
 * Manages timestamp updates and segment operations for transcription.
 */
export const useUpdateTimestamp = () => {
  /**
   * Updates the transcription timestamp with the provided payload.
   * @param {IUpdateTimestamp} [payload] - The timestamp update data.
   * @returns {Promise<any>} The response data from the API.
   */
  const updateTranscribeTimestamp = async (payload?: IUpdateTimestamp) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: SALINA.TRANSCRIBE.UPDATE_TIMESTAMPS,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      data: formData,
    });

    return response.data;
  };

  /**
   * Updates a segment with the provided payload.
   * @param {IUpdateSegment} payload - The segment update data.
   * @returns {Promise<any>} The response data from the API.
   */
  const updateSegment = async (payload: IUpdateSegment) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: SALINA.TRANSCRIPT.POST.UPDATE_SEGMENT,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      data: formData,
    });

    return response.data;
  };

  /**
   * Adds a new transcription timestamp with the provided payload.
   * @param {IUpdateTimestamp} [payload] - The timestamp addition data.
   * @returns {Promise<any>} The response data from the API.
   */
  const addTranscribeTimestamp = async (payload?: IUpdateTimestamp) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: SALINA.TRANSCRIBE.ADD_TIMESTAMPS,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      data: formData,
    });

    return response.data;
  };

  /**
   * Adds a new segment with the provided payload.
   * @param {AddSegmentPayloadType} payload - The segment addition data.
   * @returns {Promise<any>} The response data from the API.
   */
  const addSegment = async (payload: AddSegmentPayloadType) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: SALINA.TRANSCRIPT.POST.ADD_SEGMENT,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      data: formData,
    });

    // const response = await POST({
    //   url: SALINA.TRANSCRIBE.POST.ADD_SEGMENT,
    //   // headers: {
    //   //   'Content-Type': 'application/x-www-form-urlencoded',
    //   // },
    //   data: payload,
    // });

    return response.data;
  };

  const addSegmentMutation = () => {
    const mutate = useMutation({
      mutationFn: addSegment,
      onSuccess: (data) => {
        console.log({ data });
      },
    });

    return mutate;
  };

  /**
   * Updates the translation timestamp with the provided payload.
   * @param {IUpdateTimestamp} [payload] - The translation timestamp update data.
   * @returns {Promise<any>} The response data from the API.
   */
  const updateTranslateTimestamp = async (payload?: IUpdateTimestamp) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: SALINA.TRANSCRIBE.TRANSLATE.UPDATE_TIMESTAMP,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      data: formData,
    });

    return response.data;
  };

  /**
   * Deletes a transcription item with the provided payload.
   * @param {IUpdateTimestamp} payload - The timestamp deletion data.
   * @returns {Promise<any>} The response data from the API.
   */
  const deleteTranscribeItem = async (payload: IUpdateTimestamp) => {
    const transformedPayload = transformPayload(payload);

    const response = await DELETE({
      url: SALINA.TRANSCRIBE.DELETE_TIMESTAMP,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Deletes a segment with the provided payload.
   * @param {IUpdateTimestamp} payload - The segment deletion data.
   * @returns {Promise<any>} The response data from the API.
   */
  const deteleteSegement = async (payload: IUpdateTimestamp) => {
    const transformedPayload = transformPayload(payload);

    const response = await DELETE({
      url: SALINA.TRANSCRIPT.DELETE.SEGMENT,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  return {
    addSegment,
    updateSegment,
    deteleteSegement,
    updateTranscribeTimestamp,
    addTranscribeTimestamp,
    updateTranslateTimestamp,
    deleteTranscribeItem,
    addSegmentMutation,
  };
};
