/* eslint-disable no-underscore-dangle */
import { Button, Input } from '@/components/ui';
import { useToast } from '@/components/ui/use-toast';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { ICreateCategoryRequestPayload } from '@/lib/typings/ICreateAgent';
import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useAgentCategoryService } from '@/dataServices/buboy/category';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import Heading from '../../Typography/Heading';

interface Props {
  onClose: () => void;
  refetch?: () => void;
}

const CreateCategoryModalContent = ({ onClose, refetch }: Props) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { createCategory, updateCategory } = useAgentCategoryService();

  const { isEditCategory, currentCategory } = useInstructBotStore();
  const [isChangesMade, setIsChangesMade] = useState(false);

  const {
    mutateAsync: createCategoryMutation,
    isLoading: createCategoryLoading,
  } = useMutation(createCategory);
  const {
    mutateAsync: updateCategoryMutation,
    isLoading: updateCategoryLoading,
  } = useMutation(updateCategory);

  const [values, setValues] = useState<ICreateCategoryRequestPayload>({
    category_name: '',
  });

  const handleCreateCategory = () => {
    createCategoryMutation(values, {
      onSuccess: () => {
        setValues({
          category_name: '',
        });
        onClose();
        queryClient.invalidateQueries(['category']);
        if (refetch) {
          refetch();
        }

        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'Category successfully created!',
        });
      },
      onError: (error: any) => {
        console.error(error);
      },
    });
  };

  const handleUpdateCategory = (id: string) => {
    updateCategoryMutation(
      { ...values, category_id: id },
      {
        onSuccess: () => {
          setValues({
            category_name: '',
          });
          onClose();
          queryClient.invalidateQueries(['category']);
          if (refetch) {
            refetch();
          }
          toast({
            variant: 'success',
            title: toastLang.success,
            description: 'Category successfully updated!',
          });
        },
        onError: (error: any) => {
          if (error.response?.data.message) {
            toast({
              variant: 'destructive',
              title: toastLang.error,
              description: error.response?.data.message || errorLang.tryAgain,
            });
          }
        },
      },
    );
  };

  useEffect(() => {
    if (isEditCategory && currentCategory) {
      setValues({
        category_name: currentCategory.category_name,
      });
    }
  }, []);

  useEffect(() => {
    const hasChanges =
      values.category_name !== currentCategory?.category_name &&
      values.category_name !== '';
    setIsChangesMade(hasChanges);
  }, [values]);

  return (
    <div className="flex flex-col gap-4">
      <Heading level={4} className="font-semibold leading-6">
        {isEditCategory ? 'Edit' : 'Create'} category
      </Heading>

      <div className=" flex flex-col gap-4">
        <div className="grid w-full items-center gap-2">
          <Input
            id="category"
            placeholder="Category name"
            value={values.category_name}
            onChange={(e) =>
              setValues({ ...values, category_name: e.target.value })
            }
            onKeyDown={(e) => {
              if (
                createCategoryLoading ||
                updateCategoryLoading ||
                !isChangesMade
              )
                return;
              if (e.key === 'Enter') {
                if (isEditCategory) {
                  handleUpdateCategory(currentCategory?._id as string);
                } else {
                  handleCreateCategory();
                }
              }
            }}
          />
        </div>
        <div className=" gap-1 flex items-center justify-end">
          <Button
            className="border-stroke-card"
            id="cancel-button-category"
            variant="outline"
            onClick={() => {
              setValues({
                category_name: '',
              });
              onClose();
            }}
          >
            Cancel
          </Button>
          {isEditCategory ? (
            <Button
              id="save-button-category"
              variant="default"
              onClick={() =>
                handleUpdateCategory(currentCategory?._id as string)
              }
              loading={updateCategoryLoading}
              disabled={!isChangesMade || updateCategoryLoading}
            >
              Save Changes
            </Button>
          ) : (
            <Button
              id="create-button-category"
              variant="default"
              onClick={() => handleCreateCategory()}
              loading={createCategoryLoading}
              disabled={!isChangesMade || createCategoryLoading}
            >
              Create
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateCategoryModalContent;
