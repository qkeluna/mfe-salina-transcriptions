/* eslint-disable @typescript-eslint/default-param-last */
import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery } from 'react-query';

const { GET, POST, DELETE } = useAxios();

/**
 * Provides note-related services including fetching, creating, updating, and deleting notes.
 */
export const useNotes = () => {
  /**
   * Retrieves notes based on the provided payload.
   *
   * @param {any} payload - The request payload for fetching notes.
   * @returns {Promise<any>} The response data containing the notes.
   */
  const getNotes = async (payload?: any) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<any>({
      url: SALINA.NOTES.GET_NOTES,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  /**
   * Retrieves notes in an infinite scrolling manner.
   *
   * @param {string} keyName - The key name for the query.
   * @param {boolean} isEnabled - Determines if the query is enabled.
   * @param {any} payload - The request payload for fetching notes.
   * @returns {Object} The infinite query object for notes.
   */
  const getInfiniteNotes = (
    keyName: string,
    isEnabled: boolean,
    payload?: any,
  ) => {
    return useInfiniteQuery({
      queryKey: [`${keyName}`, payload],
      queryFn: async ({ pageParam }: any) => {
        const pagePayload = {
          ...payload,
          page: pageParam,
        };

        const res = await getNotes(pagePayload);
        return res;
      },
      enabled: isEnabled,

      getNextPageParam: (lastPage: any) => {
        const nextPage = (lastPage.meta.pagination.current_page || 0) + 1;
        return nextPage <= lastPage.meta.pagination.total_pages
          ? nextPage
          : null;
      },
      keepPreviousData: true,
      staleTime: Infinity,
    });
  };

  /**
   * Creates a new note based on the provided payload.
   *
   * @param {any} payload - The request payload for creating a note.
   * @returns {Promise<any>} The response data from the note creation request.
   */
  const createNote = async (payload: any) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<any>({
      url: SALINA.NOTES.CREATE_NOTE,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Updates an existing note based on the provided payload.
   *
   * @param {any} payload - The request payload for updating a note.
   * @returns {Promise<any>} The response data from the note update request.
   */
  const updateNote = async (payload: any) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST<any>({
      url: SALINA.NOTES.UPDATE_NOTE,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  };

  /**
   * Deletes a note based on the provided payload.
   *
   * @param {any} payload - The request payload for deleting a note.
   * @returns {Promise<any>} The response data from the note deletion request.
   */
  const deleteNote = async (payload: any) => {
    const transformedPayload = transformPayload(payload);

    const response = await DELETE<any, any>({
      url: SALINA.NOTES.DELETE_NOTE,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  return {
    getNotes,
    updateNote,
    deleteNote,
    createNote,
    getInfiniteNotes,
  };
};
