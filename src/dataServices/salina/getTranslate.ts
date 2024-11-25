import { useAxios } from '@/hooks/useAxios';
import { BEBOT, SALINA } from '@/shared/endpoints/endpoints';
import { transformPayload } from '@/lib/transformPayload';
import { IPDFMarkdownGetResponse } from '@/lib/typings/ISalina';
import { MarkdownText } from '@/zustand/stores/mainStore';

const { GET, POST } = useAxios();

type PDFMarkdownPayload = {
  file_id: string;
  page_number: number;
  paragraphs_per_page: number;
  uploaded_by: string;
};

type PDFMarkdownUpdatePayload = {
  _id: string;
  object_id: number;
  edited_sentences: MarkdownText;
  uploaded_by: string;
};

/**
 * Provides translation services for user requests.
 */
const getUserTranslateService = () => {
  /**
   * Retrieves user translation based on the provided payload.
   *
   * @param {any} payload - The request payload for translation.
   * @returns {Promise<any>} The response data containing the translation.
   */
  const getUserTranslate = async (payload: any) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<any>({
      url: SALINA.TRANSCRIBE.TRANSLATE.GET,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  /**
   * Fetches the original markdown of a PDF document.
   *
   * @param {PDFMarkdownPayload} payload - The request payload containing PDF details.
   * @returns {Promise<IPDFMarkdownGetResponse>} The response data containing the markdown.
   */
  const getPDFMarkdown = async (payload: PDFMarkdownPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<IPDFMarkdownGetResponse>({
      url: BEBOT.DOCUMENT.ORIGINAL_MARKDOWN.ORIGINAL_DOCUMENT_PAGINATED,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  /**
   * Updates the markdown of a PDF document.
   *
   * @param {PDFMarkdownUpdatePayload} payload - The request payload containing update details.
   * @returns {Promise<any>} The response data from the update request.
   */
  const updatePDFMarkdown = async (payload: PDFMarkdownUpdatePayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<any>({
      url: BEBOT.DOCUMENT.ORIGINAL_MARKDOWN.UPDATE_DOCUMENT,
      data: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  return {
    getUserTranslate,
    getPDFMarkdown,
    updatePDFMarkdown,
  };
};

export default getUserTranslateService;
