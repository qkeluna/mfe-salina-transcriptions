import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { SALINA } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

/**
 * Handles proofread updates by transforming the payload and sending it to the server.
 *
 * @param {any} payload - The data to be updated for proofread.
 * @returns {Promise<any>} The server response after updating the proofread.
 */
const postProofread = () => {
  const updateProofread = async (payload: any) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST<any>({
      url: SALINA.TRANSCRIBE.UPDATE_PROOFREAD,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response;
  };

  return {
    updateProofread,
  };
};

export default postProofread;
