/* eslint-disable react/no-unescaped-entities */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';
import { useTranslateService } from '@/dataServices/salina/translateService';
import useTranslate from '@/hooks/useTranslate';
import { getTranslationService } from '@/lib/utils';
import { useTranslatedStore } from '@/zustand/stores';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useState } from 'react';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';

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
        className="h-full px-2 group"
        variant="ghost"
        icon={
          <Icon.CheckList className="text-icon-main size-5 group-hover:text-black" />
        }
        onClick={() => setIsApplyModalOpen(true)}
      />

      <Dialog
        open={isApplyModalOpen}
        onOpenChange={() => {
          if (isLoadiongTranslationApi) return;
          setIsApplyModalOpen(!isApplyModalOpen);
        }}
      >
        <DialogContent className="sm:max-w-[435px] border-stroke-card">
          <div className="flex items-start gap-2">
            <Icon.WarningIcon className="text-yellow-500 w-[1.3rem]" />
            <div>
              <DialogHeader>
                <DialogTitle className="flex gap-2">
                  <span className="text-[20px]">
                    Apply all suggested changes
                  </span>
                </DialogTitle>
              </DialogHeader>

              <DialogDescription className="mt-2">
                This will apply all suggested changes in the highlights
              </DialogDescription>
            </div>
          </div>

          <DialogFooter>
            <Button
              disabled={isLoadiongTranslationApi}
              variant="outline"
              onClick={() => setIsApplyModalOpen(false)}
            >
              Cancel
            </Button>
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
                      onSuccess: async () => {
                        if (translationServiceFromParams) {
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

                          setTimeout(() => {
                            setIsLoadiongTranslationApi(false);
                          }, 100);

                          toast({
                            variant: 'success',
                            title: 'Success',
                            description: 'Applied All Changes',
                          });
                        }
                      },

                      onError: () => {
                        setIsLoadiongTranslationApi(false);
                      },
                    },
                  );
                }
              }}
            >
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ApplyAllButton;
