/* eslint-disable no-underscore-dangle */
import Heading from '@/components/customs/Typography/Heading';
import { Button, Input } from '@/components/ui';
import { useTheme } from '@/components/ui/theme-provider';
import { toast } from '@/components/ui/use-toast';
import transcriptTags from '@/dataServices/salina/transcriptTags';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { toastLang } from '@/lib/lang/toastLang';
import { ITranscribeSchema } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useState } from 'react';
import { IoClose } from 'react-icons/io5';
import { useMutation } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';

/**
 * Render a modal for managing transcript tags.
 * Fetches video details and allows adding or removing tags.
 */
const TagsModal = () => {
  const { videoDetails, setVideoDetails } = transcribeStore([
    'videoDetails',
    'setVideoDetails',
  ]);

  const [tagList, setTagList] = useState<any[]>(() => videoDetails?.tags || []);

  const [inputTags, setInputTags] = useState<string>('');
  const [existingTags, setExistingTags] = useState<string[]>([]);

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');

  const { pathname } = useLocation();
  const isInSharePath = pathname.includes('/transcriptions/shared');

  const { addTranscribeTag, removeTranscribeTag } = transcriptTags();

  const { theme } = useTheme();

  const { mutateAsync: addTranscribeTagMutation, isLoading } =
    useMutation(addTranscribeTag);

  const { mutateAsync: removeTranscribeTagMutation } =
    useMutation(removeTranscribeTag);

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
        const updatedTags = {
          ...videoDetails,
          tags: newTags,
        };
        setVideoDetails(updatedTags as ITranscribeSchema);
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

        const updatedTags = {
          ...videoDetails,
          tags: updateList,
        };

        setVideoDetails(updatedTags as ITranscribeSchema);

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

  return (
    <div className="flex flex-col gap-3 pb-2">
      <Heading level={6} className="font-semibold">
        Tags
      </Heading>
      <div
        className={cn(
          'grid w-full grid-cols-[1fr,_5rem] gap-2 bg-red-500/0',
          isInSharePath && 'hidden',
        )}
      >
        <Input
          id="tags-input-tagmodal"
          className="border-stroke-card bg-background-main"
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
          <p className="scrollbar flex max-h-[8rem] flex-wrap gap-1 text-[.8rem] text-red-500">
            Tags Already Exist
            {existingTags.map((tag) => {
              return <span>{`'${tag}'`}</span>;
            })}
          </p>
        )}
      </div>

      {/* TAGS */}
      <div className="flex w-full flex-wrap gap-2">
        {tagList &&
          tagList?.map((tag) => (
            <div key={tag}>
              <Button
                id={`${tag}-button`}
                className={cn(
                  'flex h-full max-h-9 cursor-default items-center gap-1 rounded-full border border-stroke-card bg-background-main px-2 py-1 font-semibold hover:bg-hover-main hover:text-text-paragraph',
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
                      'm-0 flex h-4 w-4 cursor-pointer items-center justify-center rounded-full p-0',
                      isInSharePath && 'hidden',
                    )}
                    onClick={() => handleRemoveTag(tag)}
                  >
                    <IoClose />
                  </Button>
                }
              >
                <p
                  className="max-w-[200px] flex-grow truncate break-all"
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
