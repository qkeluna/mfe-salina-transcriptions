import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { IUpdateSegment, IUpdateTimestamp } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useMutation } from 'react-query';

const { DELETE, POST } = useAxios();

type DeleteSegementPayload = {
  process_id: string;
  segment_id: string;
};

/**
 * Provides services to update segments in the Salina application.
 */
export const updateSegmentServices = () => {
  /**
   * Adds a translated segment with a timestamp.
   * @param {IUpdateTimestamp} payload - The payload containing the timestamp data.
   * @returns {Promise<Object>} The response data from the API.
   */
  const addTranslatedSegment = async (payload: IUpdateTimestamp) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: SALINA.TRANSCRIBE.TRANSLATE.ADD_TIMESTAMP,
      data: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  /**
   * Deletes a segment based on the provided payload.
   * @param {DeleteSegementPayload} payload - The payload containing process and segment IDs.
   * @returns {Promise<Object>} The response data from the API.
   */
  const deteleteSegement = async (payload: DeleteSegementPayload) => {
    // const transformedPayload = transformPayload(payload);

    const response = await DELETE({
      url: SALINA.TRANSCRIBE.DELETE.SEGMENT,
      params: payload,
    });
    return response.data;
  };

  const deleteSegmentMutation = () => {
    const mutate = useMutation({
      mutationFn: deteleteSegement,
    });

    return mutate;
  };

  const deleteSegmentV2 = async (payload: DeleteSegementPayload) => {
    const response = await DELETE({
      url: SALINA.TRANSCRIBE.SYNC.DELETE_SEGMENT,
      data: payload,
    });

    return response.data;
  };

  const deleteSegmentMutationV2 = () => {
    const mutate = useMutation({
      mutationFn: deleteSegmentV2,
    });

    return mutate;
  };

  /**
   * Updates a segment with the provided payload.
   * @param {IUpdateSegment} payload - The payload containing the segment update data.
   * @returns {Promise<Object>} The response data from the API.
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

  return {
    addTranslatedSegment,
    deteleteSegement,
    updateSegment,
    deleteSegmentMutation,
    deleteSegmentV2,
    deleteSegmentMutationV2,
  };
};
