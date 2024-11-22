import { useAxios } from '@/hooks/useAxios';
import { IUrlMedaDataResponseSchema } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';

const { GET } = useAxios();

/**
 * Retrieves metadata for a given link.
 *
 * @param {Object} params - The parameters for the request.
 * @param {string} params.link - The URL for which to retrieve metadata.
 * @returns {Promise<IUrlMedaDataResponseSchema>} The response data containing the link metadata.
 */
export const getLinkMetaData = () => {
  const linkMetaData = async ({ link }: { link: string }) => {
    const response = await GET<IUrlMedaDataResponseSchema>({
      url: SALINA.GET_LINK_METADATA,
      params: {
        url: link,
        fields: 'filesize_approx,is_live,was_live,duration',
      },
    });

    return response.data;
  };

  return {
    linkMetaData,
  };
};
