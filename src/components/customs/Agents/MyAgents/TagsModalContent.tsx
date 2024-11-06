/* eslint-disable no-underscore-dangle */
import { Button, Input } from '@/components/ui';
import { useState } from 'react';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { useToast } from '@/components/ui/use-toast';
import { userAgentService } from '@/dataServices/buboy/userAgent';
import { useMutation } from 'react-query';
import { toastLang } from '@/lib/lang/toastLang';
import { errorLang } from '@/lib/lang/errorLang';
import { truncatedFileName } from '@/lib/helpers/stringHelpers';
import { IoClose } from 'react-icons/io5';
import Heading from '../../Typography/Heading';

interface Props {
  selectedAgent: IAgent;
}

const TagsModalContent = ({ selectedAgent }: Props) => {
  const { toast } = useToast();
  const [currentTags, setCurrentTags] = useState(
    selectedAgent?.agent_tags || [],
  );
  const [newTag, setNewTag] = useState<string>('');
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const [isAddLoading, setIsAddLoading] = useState(false);

  const { updateAgent } = userAgentService();

  const { mutateAsync: updateAgentMutation } = useMutation(updateAgent);

  const handleAddTag = () => {
    setIsAddLoading(true);
    const updatedValues: any = {
      _id: selectedAgent._id,
      add_to_tags: [],
    };

    // CHECK IF newTag CONTAINS A COMMA
    if (newTag.includes(',')) {
      // Use regex to split by commas and remove whitespace
      const tags = newTag.split(/\s*,\s*/).filter((tag) => tag.trim() !== '');

      // Add each tag to updatedValues.add_to_tags individually
      updatedValues.add_to_tags = tags;
    } else {
      // Handle the case when newTag does not contain a comma
      updatedValues.add_to_tags.push(newTag.trim());
    }

    // CHECK TAG FIRST IF ALREADY IN TAGS ARRAY OF SELECTED AGENT
    if (selectedAgent.agent_tags?.includes(newTag)) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Tag Already Exist',
      });
      setNewTag('');
      setIsAddLoading(false);
      // IF NOT IN THE ARRAY . ADD NEW TAG TO THE TAG ARRAY LIST
    } else {
      updateAgentMutation(
        {
          token: { ...updatedValues },
        },
        {
          onSuccess: () => {
            toast({
              variant: 'success',
              title: 'Success',
              description: 'Tag has been updated.',
            });
            // queryClient.invalidateQueries(['agents_user_all']);
            // refetch();
            setCurrentTags((prevTags) => [
              ...prevTags,
              ...updatedValues.add_to_tags,
            ]);
            // setSelectedAgent({
            //   ...selectedAgent,
            //   agent_tags: [
            //     ...selectedAgent.agent_tags,
            //     ...updatedValues.add_to_tags,
            //   ],
            // } as any);
            setNewTag('');
            setIsAddLoading(false);
          },
          onError: (error: any) => {
            toast({
              variant: 'destructive',
              title: toastLang.error,
              description: error.response?.data.message || errorLang.tryAgain,
            });
            setIsAddLoading(false);
          },
        },
      );
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    // Create a new array without the tag at the specified index
    // const newTags = tags.filter((_, index) => index !== indexToRemove);
    setIsDeleteLoading(true);
    const updatedValues: any = {
      _id: selectedAgent?._id,
      remove_tags: [tagToRemove],
    };

    updateAgentMutation(
      {
        token: { ...updatedValues },
      },
      {
        onSuccess: () => {
          toast({
            variant: 'success',
            title: 'Success',
            description: 'Tag has been removed.',
          });

          // queryClient.invalidateQueries(['agents_user_all']);
          setNewTag('');

          setCurrentTags((prevTags) =>
            prevTags.filter((tag) => tag !== tagToRemove),
          );
          setIsDeleteLoading(false);
        },
        onError: (error: any) => {
          console.error(error);
        },
      },
    );
  };

  return (
    <div className="flex flex-col gap-3 pb-2">
      <Heading level={6} className="font-semibold">
        Tags
      </Heading>
      <div className="w-full flex items-center justify-between gap-2">
        <Input
          id="tags-input-tagsmodal"
          size={80}
          placeholder="Separate tags with a comma"
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === 'Enter' &&
              !isAddLoading &&
              newTag !== '' &&
              newTag.trim() !== ''
            ) {
              handleAddTag();
              setNewTag('');
            }
          }}
        />
        <Button
          id="add-button-tag"
          onClick={handleAddTag}
          disabled={!newTag.length || isAddLoading || newTag.trim() === ''}
          loading={isAddLoading}
        >
          Add
        </Button>
      </div>

      {/* TAGS */}
      <div className="flex gap-2 w-full flex-wrap">
        {selectedAgent &&
          currentTags.map((tag) => (
            <div key={tag}>
              <Button
                id={`${tag}-button`}
                variant="outline"
                key={tag}
                childClass="flex-row-reverse"
                icon={
                  <Button
                    id={`${tag}-close-button`}
                    variant="ghost"
                    className="cursor-pointer rounded-full h-4 w-4 p-0 m-0 flex items-center justify-center"
                    onClick={() => handleRemoveTag(tag)}
                    disabled={isDeleteLoading}
                  >
                    <IoClose />
                  </Button>
                }
                className="flex h-full max-h-9 items-center gap-1 bg-background-600 border border-stroke-card  hover:bg-gray-400 px-2 py-1 font-normal cursor-default  rounded-full"
              >
                <p className="text-xs" title={tag}>
                  {truncatedFileName({ value: tag, maxLength: 15 })}
                </p>
              </Button>
            </div>
          ))}
      </div>
    </div>
  );
};

export default TagsModalContent;
