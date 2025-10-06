/* eslint-disable react/no-unescaped-entities */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { useTranslateService } from '@/dataServices/salina/translateService';
import useTranslate from '@/hooks/useTranslate';
import { getTranslationService } from '@/lib/utils';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useState } from 'react';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const ApplyAllButton = () => {
  const { applyAllSuggestedChange } = useTranslateService();
  const {
    showTranslatedSentences,
    handleGetTranslationTranscript,
    showTranslatedSegments,
  } = useTranslate();
  const { mutate: apllyAllChange, isLoading: apiLoading } = useMutation(
    applyAllSuggestedChange,
  );

  const [searchParams] = useSearchParams();

  const processIdFromParams = searchParams.get('processId');
  const translationLanguageFromParams = searchParams.get('translationLanguage');
  const translationServiceFromParams = searchParams.get('translationService');

  const [isLoadiongTranslationApi, setIsLoadiongTranslationApi] =
    useState(false);

  const { translatedSentencesDetails, isApplyModalOpen, setIsApplyModalOpen } =
    useIdiomsStore([
      'translatedSentencesDetails',
      'isApplyModalOpen',
      'setIsApplyModalOpen',
    ]);

  const { isWordCountMatch } = useTranslatedStore(['isWordCountMatch']);

  const applied = translatedSentencesDetails.every((sentence) => {
    if (sentence.idioms) {
      return sentence.idioms.every((idiom: any) => idiom.status === 'applied');
    }
    return true;
  });

  return (
    <>
      <Button
        disabled={applied}
        className="group h-full px-2"
        variant="ghost"
        icon={
          <Icon.CheckList className="size-5 text-icon-main group-hover:text-black" />
        }
        onClick={() => setIsApplyModalOpen(true)}
      />

      <AlertDialog
        open={isApplyModalOpen}
        onOpenChange={() => {
          if (isLoadiongTranslationApi) return;
          setIsApplyModalOpen(!isApplyModalOpen);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              <div className="flex items-center gap-2">
                <Icon.WarningIcon className="w-[1.3rem] text-yellow-500" />
                <div>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="flex gap-2">
                      <span className="text-[20px] text-text-paragraph">
                        Apply all suggested changes
                      </span>
                    </AlertDialogTitle>
                  </AlertDialogHeader>
                </div>
              </div>
            </AlertDialogTitle>
            <AlertDialogDescription className="mt-2 text-text-paragraph/80">
              This will apply all suggested changes in the highlights
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="border-none bg-card-button hover:bg-hover-collection-card hover:text-text-paragraph"
              disabled={isLoadiongTranslationApi}
            >
              Cancel
            </AlertDialogCancel>
            <Button
              disabled={apiLoading || isLoadiongTranslationApi}
              loading={apiLoading || isLoadiongTranslationApi}
              onClick={() => {
                if (
                  processIdFromParams &&
                  translationLanguageFromParams &&
                  translationServiceFromParams
                ) {
                  setIsLoadiongTranslationApi(true);
                  apllyAllChange(
                    {
                      process_id: processIdFromParams!,
                      target_translation_iso_code:
                        translationLanguageFromParams!,
                      translated_by: getTranslationService(isWordCountMatch),
                    },
                    {
                      onSuccess: async (response) => {
                        showTranslatedSentences({
                          target_translation_iso_code:
                            translationLanguageFromParams!,
                          refetchApi: true,
                        });

                        showTranslatedSegments({
                          process_id: processIdFromParams!,
                          target_translation_iso_code:
                            translationLanguageFromParams!,
                          model_used: getTranslationService(isWordCountMatch),
                          fetchApi: true,
                        });

                        handleGetTranslationTranscript({
                          language: {
                            label: translationLanguageFromParams!,
                            value: translationLanguageFromParams!,
                          },
                          isWordCountMatchPayload: isWordCountMatch,
                          fetchApi: true,
                        });

                        setIsApplyModalOpen(false);

                        toast({
                          variant: 'success',
                          title: 'Success',
                          description: response.message,
                        });
                      },

                      onSettled: () => {
                        setTimeout(() => {
                          setIsLoadiongTranslationApi(false);
                        }, 100);
                      },
                    },
                  );
                }
              }}
            >
              Save changes
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default ApplyAllButton;
