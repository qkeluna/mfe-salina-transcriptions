/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';
import vadService from '@/dataServices/salina/new-workflow/vadService';
import useChangeLanguageStatus from '@/hooks/useChangeLanguageStatus';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useEffect, useState } from 'react';
import { useMutation, useQuery } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import LanguageCombobox from '../../LanguageCombobox/LanguageCombobox';
import TooltipWrapper from '../../Wrappers/TooltipWrapper';
import { useWebSocket } from '../../Wrappers/WebsocketProvider';

const ChangeLanguageModal = () => {
  const { socket } = useWebSocket();
  const { updateStatusForAllDataTypes } = useChangeLanguageStatus();

  const { changeLanguage, getLanguageStats } = vadService();
  const { mutateAsync: changeLanguageMutation, isLoading } =
    useMutation(changeLanguage);

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const fileId = searchParams.get('fileId');
  const chatRoomId = searchParams.get('rid');

  const [recommendedLanguages, setRecommendedLanguages] = useState<string[]>(
    [],
  );

  const {
    videoDetails,
    openChangeLanguageModal,
    setOpenChangeLanguageModal,
    selectedTextData,
    setReprocessLanguage,
    reprocessLanguage,
    setIsChangeLanguageTriggered,
  } = transcribeStore([
    'videoDetails',
    'openChangeLanguageModal',
    'setOpenChangeLanguageModal',
    'selectedTextData',
    'setReprocessLanguage',
    'reprocessLanguage',
    'setIsChangeLanguageTriggered',
  ]);

  // get language stats when modal opens
  const { data: languageStatsData } = useQuery(
    ['languageStats', processId],
    () => getLanguageStats({ process_id: processId || '' }),
    {
      enabled: !!processId && openChangeLanguageModal,
      retry: false,
      staleTime: 5 * 60 * 1000, // 5minutes
      onError: (error: any) => {
        console.error('Failed to fetch language stats:', error);
      },
    },
  );

  // extract top 3 recommended languages from stats
  useEffect(() => {
    if (languageStatsData?.data && typeof languageStatsData.data === 'object') {
      const languageCounts = Object.entries(languageStatsData.data)
        .map(([code, count]) => ({
          code,
          count: count as number,
        }))
        .sort((a, b) => b.count - a.count);

      const top3 = languageCounts.slice(0, 3).map((item) => item.code);
      setRecommendedLanguages(top3);
    }
  }, [languageStatsData]);

  const handleLanguageChange = async () => {
    if (!selectedTextData?.words || selectedTextData.words.length === 0) return;

    if (selectedTextData.containerId) {
      updateStatusForAllDataTypes(selectedTextData.containerId, 'processing');
    }

    try {
      setIsChangeLanguageTriggered(true);
      await changeLanguageMutation({
        process_id: processId || '',
        file: videoDetails?.file_url?.converted || '',
        target_translation_iso_code: reprocessLanguage.value,
        words: selectedTextData.words.map((word) => ({
          paragraph_id: selectedTextData.containerId,
          word_id: word.word_id || word._id,
        })),
        file_id: fileId || '',
        chat_room_id: chatRoomId || '',
      });

      socket.emit('join_room', processId || '');

      setOpenChangeLanguageModal(false);
    } catch (error: any) {
      setIsChangeLanguageTriggered(false);

      if (selectedTextData.containerId) {
        updateStatusForAllDataTypes(selectedTextData.containerId, 'failed');
      }

      toast({
        title: toastLang.error,
        description: error.response?.data.message || errorLang.tryAgain,
        variant: 'destructive',
        duration: 3000,
      });

      console.error(error);
    }
  };

  return (
    <Dialog
      open={openChangeLanguageModal}
      onOpenChange={(openModal) => {
        setOpenChangeLanguageModal(openModal);

        if (!openModal) {
          setReprocessLanguage({
            label: '',
            value: '',
          });
        }
      }}
    >
      <DialogContent className="reprocess-modal flex max-h-[90vh] max-w-md flex-col gap-6 bg-background-main p-8">
        <div className="flex w-full flex-col text-center text-text-paragraph">
          <h2 className="text-2xl font-semibold leading-[1.4]">
            Change Language
          </h2>
          <p className="text-balance text-sm text-placeholder-dark">
            Select the correct language from the options below.
          </p>
        </div>

        <LanguageCombobox
          grouped={recommendedLanguages.length > 0}
          recommendedLanguages={recommendedLanguages}
        />

        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            className="rounded-md border-none bg-card-button hover:bg-hover-collection-card hover:text-text-paragraph"
            disabled={isLoading}
            onClick={() => {
              setOpenChangeLanguageModal(false);
              setReprocessLanguage({
                label: '',
                value: '',
              });
            }}
          >
            Cancel
          </Button>
          <TooltipWrapper
            side="top"
            content="Please select a language before proceeding"
            hidden={
              !!(reprocessLanguage.value && reprocessLanguage.value !== '')
            }
          >
            <div className="inline-block">
              <Button
                variant="default"
                className="rounded-md border-none"
                icon={<Icon.Translate className="size-4" />}
                onClick={handleLanguageChange}
                loading={isLoading}
                disabled={
                  isLoading ||
                  !reprocessLanguage.value ||
                  reprocessLanguage.value === ''
                }
              >
                Change
              </Button>
            </div>
          </TooltipWrapper>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ChangeLanguageModal;
