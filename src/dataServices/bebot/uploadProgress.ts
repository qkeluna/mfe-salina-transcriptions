import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IProcessReferencePayload,
  IUploadProgressRequestPayload,
  IUploadProgressResponsePayload,
} from '@/lib/typings/IBebotUpload';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useQuery } from 'react-query';

const { GET, POST } = useAxios();

/**
 * Provides services for tracking upload progress.
 *
 * @returns {Object} An object containing methods for retrieving file and note progress.
 */
export const uploadProgressService = () => {
  /**
   * Fetches the progress of a file upload.
   *
   * @param {IUploadProgressRequestPayload} [payload] - The payload containing file upload details.
   * @returns {Promise<IUploadProgressResponsePayload>} The response data containing file upload progress.
   */
  const getFileProgressDao = async (
    payload?: IUploadProgressRequestPayload,
  ) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<IUploadProgressResponsePayload>({
      url: BEBOT.UPLOAD.PROGRESS,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Fetches the progress of a note upload.
   *
   * @param {IProcessReferencePayload} [payload] - The payload containing note upload details.
   * @returns {Promise<any>} The response data containing note upload progress.
   */
  const getNoteProgressDao = async (payload?: IProcessReferencePayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<any>({
      url: BEBOT.UPLOAD.PROGRESS_REFERENCE,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Retrieves the file upload progress using a query.
   *
   * @param {string} [id] - The ID of the file.
   * @param {boolean} [refetch] - Flag to enable refetching of the query.
   * @returns {Object} The query result containing file upload progress.
   */
  const getFileProgress = (id?: string, refetch?: boolean) => {
    return useQuery<IUploadProgressResponsePayload, Error>(
      ['file_progress', id],
      () => getFileProgressDao({ file_id: id as string }),
      {
        refetchInterval: 900,
        enabled: refetch,
      },
    );
  };

  /**
   * Retrieves the note upload progress using a query.
   *
   * @param {string} type - The type of the note.
   * @param {string} [id] - The ID of the note.
   * @param {boolean} [refetch] - Flag to enable refetching of the query.
   * @returns {Object} The query result containing note upload progress.
   */
  const getNoteProgress = (type: string, id?: string, refetch?: boolean) => {
    return useQuery<IUploadProgressResponsePayload, Error>(
      ['file_progress', id],
      () =>
        getNoteProgressDao({
          reference_id: id as string,
          type,
        }),
      {
        refetchInterval: 900,
        enabled: refetch,
      },
    );
  };

  /**
   * Triggers the processing of a file reference.
   *
   * @param {IProcessReferencePayload} [payload] - The payload containing reference details.
   * @returns {Promise<any>} The response data after triggering the process.
   */
  const triggerFileProcessReferenceDao = async (
    payload?: IProcessReferencePayload,
  ) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<any>({
      url: BEBOT.UPLOAD.PROCESS_REFERENCE,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Triggers the processing of a file reference using a query.
   *
   * @param {string} type - The type of the reference.
   * @param {string} [id] - The ID of the reference.
   * @param {boolean} [refetch] - Flag to enable refetching of the query.
   * @returns {Object} The query result after triggering the process.
   */
  const triggerFileProcessReference = (
    type: string,
    id?: string,
    refetch?: boolean,
  ) => {
    return useQuery<IUploadProgressResponsePayload, Error>(
      ['file_progress', id],
      () =>
        triggerFileProcessReferenceDao({
          reference_id: id as string,
          type,
        }),
      {
        refetchInterval: 900,
        enabled: refetch,
      },
    );
  };

  /**
   * Updates the processing of a file reference.
   *
   * @param {IProcessReferencePayload} [payload] - The payload containing reference details.
   * @returns {Promise<any>} The response data after updating the process.
   */
  const updateFileProcessReferenceDao = async (
    payload?: IProcessReferencePayload,
  ) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<any>({
      url: BEBOT.UPLOAD.PROCESS_REFERENCE,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Updates the processing of a file reference using a query.
   *
   * @param {string} type - The type of the reference.
   * @param {string} [id] - The ID of the reference.
   * @param {boolean} [refetch] - Flag to enable refetching of the query.
   * @returns {Object} The query result after updating the process.
   */
  const updateFileProcessReference = (
    type: string,
    id?: string,
    refetch?: boolean,
  ) => {
    return useQuery<IUploadProgressResponsePayload, Error>(
      ['file_progress', id],
      () =>
        updateFileProcessReferenceDao({
          reference_id: id as string,
          type,
        }),
      {
        refetchInterval: 900,
        enabled: refetch,
      },
    );
  };

  return {
    getFileProgressDao,
    getFileProgress,
    triggerFileProcessReference,
    triggerFileProcessReferenceDao,
    updateFileProcessReference,
    updateFileProcessReferenceDao,
    getNoteProgress,
    getNoteProgressDao,
  };
};
