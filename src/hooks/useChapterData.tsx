import { useState, useEffect } from 'react';
import { useChapterServices } from '@/dataServices/salina/chaptersService';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { IChapterGetResponse } from '@/lib/typings/ISalina';

/**
 * Fetches chapter data based on the provided process ID.
 * Manages loading state, chapter availability, and chapter tab status.
 *
 * @param {string | null} processId - The ID of the process to fetch chapters for.
 * @returns {Object} An object containing loading state, chapter availability, tab status, and chapter data.
 */
export const useChapterData = (processId: string | null) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isChapterAvailable, setIsChapterAvailable] = useState(false);
  const [isChaptersTabDisabled, setIsChaptersTabDisabled] = useState(false);
  const [chaptersData, setChaptersData] = useState<IChapterGetResponse | null>(
    null,
  );
  const { getChapters } = useChapterServices();
  const { hasDataSentence } = useIdiomsStore(['hasDataSentence']);

  useEffect(() => {
    const fetchChapterData = async () => {
      if (!processId) {
        setIsLoading(false);
        return;
      }

      try {
        const data = await getChapters({ process_id: processId });
        setChaptersData(data);

        if (data.data?.chapterization_status && data.data?.chapterization) {
          setIsChapterAvailable(true);
          setIsChaptersTabDisabled(false);
        } else {
          setIsChapterAvailable(false);
          setIsChaptersTabDisabled(!hasDataSentence);
        }
      } catch (error) {
        setIsChapterAvailable(false);
        setIsChaptersTabDisabled(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchChapterData();
  }, [processId, hasDataSentence]);

  return { isLoading, isChapterAvailable, isChaptersTabDisabled, chaptersData };
};
