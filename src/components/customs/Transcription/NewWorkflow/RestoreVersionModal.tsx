/* eslint-disable no-underscore-dangle */
import Button from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import versionHistory from '@/dataServices/salina/new-workflow/versionHistory';
import useTranslate from '@/hooks/useTranslate';
import { errorLang } from '@/lib/lang/errorLang';
import { getTranslationService } from '@/lib/utils';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useEffect, useState } from 'react';
import { useQueryClient } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import Heading from '../../Typography/Heading';

const RestoreVersionModal = ({
  version,
  state,
}: {
  version: number;
  state: string;
}) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { modalConfig, closeModal } = useMainStore([
    'modalConfig',
    'closeModal',
  ]);
  const { setSentencesDetails } = useIdiomsStore(['setSentencesDetails']);
  const { isWordCountMatch, translationTargetLanguage } = useTranslatedStore([
    'isWordCountMatch',
    'translationTargetLanguage',
  ]);
  const { isRefetchingVersion, setIsRefetchingVersion } = transcribeStore([
    'isRefetchingVersion',
    'setIsRefetchingVersion',
  ]);

  const {
    saveVersion,
    getVersionHistory,
    saveTranslatedVersion,
    getVersionHistoryTranslated,
  } = versionHistory();
  const { handleGetTranslationTranscript, showTranslatedSegments } =
    useTranslate();

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const translationLanguage = searchParams.get('translationLanguage');

  const [isLoading, setIsLoading] = useState(false);
  const [closeAfterRestore, setCloseAfterRestore] = useState(false);

  const invalidateVersionHistory = async () => {
    if (state === 'original') {
      await queryClient.invalidateQueries({
        queryKey: ['version-history'],
      });
      await queryClient.prefetchQuery(['version-history'], async () => {
        const response = await getVersionHistory({
          process_id: processId || '',
        });
        return response.data;
      });
    }

    if (state === 'translated') {
      await queryClient.invalidateQueries({
        queryKey: ['version-history-translated'],
      });
      await queryClient.prefetchQuery(
        ['version-history-translated'],
        async () => {
          const response = await getVersionHistoryTranslated({
            process_id: processId || '',
            model_used: getTranslationService(isWordCountMatch),
            language: translationLanguage || '',
          });
          return response.data;
        },
      );
    }
  };

  const handleRestoreVersion = async () => {
    setIsLoading(true);

    if (state === 'original') {
      try {
        await saveVersion({
          process_id: processId || '',
          version,
        }).then(async () => {
          setIsRefetchingVersion(true);

          document.dispatchEvent(new CustomEvent('refetch-paragraphs'));
          document.dispatchEvent(new CustomEvent('refetch-segments'));

          setSentencesDetails([]);
          await queryClient.invalidateQueries({
            queryKey: ['transcript-sentences-v1'],
          });

          await invalidateVersionHistory();
          setCloseAfterRestore(true);
        });
      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: error?.response?.data?.message || errorLang.tryAgain,
          duration: 3000,
        });
      } finally {
        setIsLoading(false);
      }
    }

    if (state === 'translated') {
      try {
        await saveTranslatedVersion({
          process_id: processId || '',
          version,
          model_used: getTranslationService(isWordCountMatch),
          language: translationLanguage || '',
        }).then(async () => {
          handleGetTranslationTranscript({
            language: translationTargetLanguage,
            isWordCountMatchPayload: isWordCountMatch,
            fetchApi: true,
          });

          showTranslatedSegments({
            process_id: processId!,
            target_translation_iso_code: translationLanguage || '',
            model_used: getTranslationService(isWordCountMatch),
            skip: 1,
            fetchApi: true,
          });

          await invalidateVersionHistory();
        });
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
        closeModal(modalConfig);
      }
    }
  };

  useEffect(() => {
    if (closeAfterRestore && !isRefetchingVersion) {
      closeModal(modalConfig);
    }
  }, [closeAfterRestore, modalConfig, isRefetchingVersion]);

  return (
    <div className="flex flex-col gap-5">
      <Heading level={6} className="font-semibold">
        Warning
      </Heading>

      <p className="text-sm text-text-paragraph">
        Restoring this version will replace all previous versions. Are you sure
        you want to proceed?
      </p>

      <div className="flex items-center justify-end gap-2">
        <Button
          id="cancel-button-alert"
          variant="outline"
          className="border-none bg-card-button text-text-paragraph hover:bg-hover-collection-card"
          onClick={() => {
            closeModal(modalConfig);
          }}
        >
          Cancel
        </Button>
        <Button
          id="proceed-button-alert"
          variant="default"
          loading={isLoading || isRefetchingVersion || closeAfterRestore}
          disabled={isLoading || isRefetchingVersion || closeAfterRestore}
          onClick={() => {
            handleRestoreVersion();
          }}
        >
          Proceed
        </Button>
      </div>
    </div>
  );
};

export default RestoreVersionModal;
