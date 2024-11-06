/* eslint-disable no-underscore-dangle */
import { InfoCircleFilled } from '@/assets/icons';
import { Button, Input, Label } from '@/components/ui';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { useAgentPersonaService } from '@/dataServices/buboy/persona';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import {
  ICreatePersonaRequestPayload,
  IPersona,
} from '@/lib/typings/ICreateAgent';
import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import Heading from '../../Typography/Heading';
import Prompt from '../../HoverCardContents/Prompt';

interface Props {
  onClose: () => void;
  isEdit?: boolean;
  currentPersona?: IPersona;
  refetch?: () => void;
}

const CreatePersonaModalContent = ({
  onClose,
  isEdit,
  currentPersona,
  refetch,
}: Props) => {
  const queryClient = useQueryClient();

  const { toast } = useToast();

  const { createPersona, updatePersona } = useAgentPersonaService();

  const { mutateAsync, isLoading } = useMutation(createPersona);
  const {
    mutateAsync: updatePersonaMutation,
    isLoading: updatePersonaLoading,
  } = useMutation(updatePersona);

  const [values, setValues] = useState<ICreatePersonaRequestPayload>({
    persona_name: '',
    prompt: '',
  });

  const handleCreatePersona = () => {
    mutateAsync(values, {
      onSuccess: () => {
        setValues({
          persona_name: '',
          prompt: '',
        });
        onClose();
        queryClient.invalidateQueries(['persona']);
        if (refetch) {
          refetch();
        }

        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'Persona successfully created!',
        });
      },
      onError: (error: any) => {
        console.error(error);
      },
    });
  };

  const handleUpdatePersona = (id: string) => {
    updatePersonaMutation(
      { ...values, persona_id: id },
      {
        onSuccess: () => {
          setValues({
            persona_name: '',
            prompt: '',
          });
          onClose();
          queryClient.invalidateQueries(['persona']);

          toast({
            variant: 'success',
            title: toastLang.success,
            description: 'Persona successfully updated!',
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
    if (isEdit && currentPersona) {
      setValues({
        persona_name: currentPersona.persona_name,
        prompt: currentPersona.prompt,
      });
    }
  }, [isEdit, currentPersona]);

  const [isChangesMade, setIsChangesMade] = useState(false);

  useEffect(() => {
    const hasChanges = values.persona_name !== '' && values.prompt !== '';
    setIsChangesMade(hasChanges);
  }, [values]);

  return (
    <div className="flex flex-col gap-4">
      <Heading level={4} className="font-semibold leading-6">
        {isEdit ? 'Edit' : 'Create new persona'}
      </Heading>

      <div className=" flex flex-col gap-4">
        <div className="grid w-full items-center gap-2">
          <Label htmlFor="name">Persona name</Label>
          <Input
            id="persona_name"
            placeholder="Persona name"
            value={values.persona_name}
            onChange={(e) =>
              setValues({ ...values, persona_name: e.target.value })
            }
          />
        </div>
        <div className="grid w-full items-center gap-2">
          <Label htmlFor="prompt" className="w-full flex items-center gap-2">
            Prompt{' '}
            <HoverCard>
              <HoverCardTrigger asChild>
                <div className="w-4 h-4 p-0 m-0 ">
                  <InfoCircleFilled
                    height={16}
                    width={16}
                    color="#033158"
                    className="cursor-pointer"
                  />
                </div>
              </HoverCardTrigger>
              <HoverCardContent className="w-80 px-2 py-1" align="start">
                <Prompt />
              </HoverCardContent>
            </HoverCard>
          </Label>
          <Textarea
            id="prompt"
            placeholder="Write your prompt here."
            rows={4}
            value={values.prompt}
            onChange={(e) =>
              setValues({ ...values, prompt: e.currentTarget.value })
            }
          />
        </div>
        <div className="mt-6 gap-1 flex items-center justify-end">
          <Button
            id="cancel-button-persona"
            variant="outline"
            onClick={() => {
              setValues({
                persona_name: '',
                prompt: '',
              });
              onClose();
            }}
          >
            Cancel
          </Button>
          {isEdit ? (
            <Button
              id="save-button-persona"
              variant="default"
              onClick={() => handleUpdatePersona(currentPersona?._id as string)}
              loading={updatePersonaLoading}
            >
              Save Changes
            </Button>
          ) : (
            <Button
              id="create-button-persona"
              variant="default"
              onClick={() => handleCreatePersona()}
              loading={isLoading}
              disabled={!isChangesMade || isLoading}
            >
              Create
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreatePersonaModalContent;
