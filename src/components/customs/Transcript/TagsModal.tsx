/* eslint-disable no-underscore-dangle */
import Heading from '@/components/customs/Typography/Heading';
import { Button, Input } from '@/components/ui';
import { useTheme } from '@/components/ui/theme-provider';
import { toast } from '@/components/ui/use-toast';
import { userVideoInfoService } from '@/dataServices/salina';
import transcriptTags from '@/dataServices/salina/transcriptTags';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useEffect, useState } from 'react';
import { IoClose } from 'react-icons/io5';
import { useMutation } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';

/**
 * Render a modal for managing transcript tags.
 * Fetches video details and allows adding or removing tags.
 */
const TagsModal = () => {
  const { setVideoDetails } = transcribeStore(['setVideoDetails']);
  const { userVideoInfo } = userVideoInfoService();

  const [tagList, setTagList] = useState<any[]>([]);

  const [inputTags, setInputTags] = useState<string>('');
  const [existingTags, setExistingTags] = useState<string[]>([]);

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');

  const { pathname } = useLocation();
  const isInSharePath = pathname.includes('/transcriptions/shared');

  const { addTranscribeTag, removeTranscribeTag } = transcriptTags();

  const { mutateAsync } = useMutation(userVideoInfo);

  const { theme } = useTheme();

  const { mutateAsync: addTranscribeTagMutation, isLoading } =
    useMutation(addTranscribeTag);

  const { mutateAsync: removeTranscribeTagMutation } =
    useMutation(removeTranscribeTag);

  const refetchVideoDetails = async () => {
    const payload = {
      _id: processId,
    };
    try {
      const response = await mutateAsync(payload);
      setVideoDetails(response.data[0]);
      setTagList(response.data[0].tags || []);
    } catch (error: any) {
      console.error(error);
    }
  };

  const addTags = async () => {
    if (!inputTags) return;
    const inputSplit = inputTags.split(',');
    const inputFilter = inputSplit.filter((flt) => flt.trim() !== '');

    const newTags: any[] = tagList;

    setInputTags('');

    const existing = inputFilter.filter((tag) => tagList.includes(tag));

    if (existing.length) {
      setExistingTags((prev) => [...new Set([...prev, ...existing])]);

      return;
    }

    try {
      const response = await addTranscribeTagMutation({
        process_id: processId!,
        tags: inputFilter,
      });

      inputFilter.forEach((spl) => {
        if (spl.trim() !== '') {
          newTags.push(spl);
        }

        toast({
          variant: 'success',
          title: 'Success',
          description: 'Tag has been added.',
        });
      });

      if (response.status === 200) {
        setTagList(newTags);
      }
    } catch (error: any) {
      setTagList(tagList);
      // eslint-disable-next-line no-console
      const { message } = extractServerErrorMessage(error);
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: message || 'Invalid Tags',
      });
    }
  };

  const handleRemoveTag = async (tagToRemove: string) => {
    const updateList = tagList.filter((val) => val !== tagToRemove);

    try {
      const response = await removeTranscribeTagMutation({
        process_id: processId!,
        tags: [tagToRemove],
      });

      if (response.server_response === 'ok') {
        setTagList(updateList);
        setExistingTags([]);
        refetchVideoDetails();

        toast({
          variant: 'success',
          title: 'Success',
          description: 'Tag has been removed.',
        });
      }
    } catch (error: any) {
      // eslint-disable-next-line no-console
      const { message } = extractServerErrorMessage(error);
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: message || 'Error has been occured',
      });
    }
  };

  useEffect(() => {
    refetchVideoDetails();
  }, []);

  return (
    <div className="flex flex-col gap-3 pb-2">
      <Heading level={6} className="font-semibold">
        Tags
      </Heading>
      <div
        className={cn(
          'w-full grid grid-cols-[1fr,_5rem] gap-2 bg-red-500/0',
          isInSharePath && 'hidden',
        )}
      >
        <Input
          id="tags-input-tagmodal"
          className="bg-background-main border-stroke-card"
          placeholder="Separate tags with a comma"
          value={inputTags}
          onChange={(e) => {
            setExistingTags([]);
            setInputTags(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addTags();
            }
          }}
        />
        <Button
          id="add-tags-button-modal"
          onClick={addTags}
          disabled={!inputTags.length || isLoading}
          loading={isLoading}
        >
          Add
        </Button>
        {existingTags.length !== 0 && (
          <p className="scrollbar text-[.8rem] text-red-500 flex gap-1 flex-wrap max-h-[8rem]">
            Tags Already Exist
            {existingTags.map((tag) => {
              return <span>{`'${tag}'`}</span>;
            })}
          </p>
        )}
      </div>

      {/* TAGS */}
      <div className="flex gap-2 w-full flex-wrap">
        {tagList &&
          tagList?.map((tag) => (
            <div key={tag}>
              <Button
                id={`${tag}-button`}
                className={cn(
                  'flex h-full max-h-9 cursor-default border border-stroke-card rounded-full items-center gap-1 bg-background-main hover:bg-hover-main hover:text-text-paragraph px-2 py-1 font-semibold',
                  theme === 'light' && 'bg-background-600',
                )}
                childClass="flex-row-reverse"
                variant="outline"
                key={tag}
                icon={
                  <Button
                    id={`remove-${tag}-button-modal`}
                    variant="ghost"
                    className={cn(
                      'cursor-pointer rounded-full h-4 w-4 p-0 m-0 flex items-center justify-center',
                      isInSharePath && 'hidden',
                    )}
                    onClick={() => handleRemoveTag(tag)}
                  >
                    <IoClose />
                  </Button>
                }
              >
                <p
                  className="flex-grow truncate break-all max-w-[200px]"
                  title={tag}
                >
                  {tag}
                </p>
              </Button>
            </div>
          ))}
      </div>
    </div>
  );
};

export default TagsModal;
