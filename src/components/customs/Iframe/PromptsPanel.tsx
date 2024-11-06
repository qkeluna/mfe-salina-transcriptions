/* eslint-disable no-underscore-dangle */
import { Button } from '@/components/ui';
// import { Textarea } from '@/components/ui/textarea';
import { IUser } from '@/lib/typings/IUser';
import { cn } from '@/lib/utils';
import { BUBOY } from '@/shared/endpoints/endpoints';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { EmbedStore } from '@/zustand/stores/embedStore';
// import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { generateInstructbotPayload } from '@/lib/helpers/stringHelpers';
import useInstructBotFileStore from '@/zustand/stores/instructBotFileStore';
import InstructBotObjectives from '../ChatAgent/InstructBot/InstructBotObjectives';

type Props = {
  prompts: any;
  name: string;
  description: string;
  avatar: string;
  role: string;
  userData?: IUser;
  editableContentPrompts?: string;
  referenceFileIds?: string[];
  isEmbeded?: boolean;
};

const PromptsPanel = ({
  prompts,
  name,
  description,
  avatar,
  userData,
  isEmbeded,
  role,
  referenceFileIds,
  editableContentPrompts,
}: Props) => {
  // const [promptValues, setPromptValues] = useState<{ [key: string]: string }>(
  //   prompts || null,
  // );

  const [searchParams] = useSearchParams();

  const { setTab } = EmbedStore();
  const { fileAttachment, s3url } = useInstructBotFileStore();

  const {
    inputValues,
    prompts: inputPrompts,
    selectedOption,
  } = useInstructBotStore();

  // const formFieldStyle = searchParams.get('formFieldStyle');
  // const formFieldThickness = searchParams.get('formFieldThickness');
  // const fieldBorderColor = searchParams.get('fieldBorderColor');
  const themeColor = searchParams.get('themeColor');
  const buttonStyle = searchParams.get('buttonStyle');
  const frameThemeFromParams = searchParams.get('frameTheme');

  const { setBotResponseForEmbed: setBotResponse, botResponse } =
    useChatBotResponseStore();

  const handleTestPromptSubmit = () => {
    setTab('result');

    const xhr = new XMLHttpRequest();
    // setBotResponse('');

    const payloads = generateInstructbotPayload({
      prompts: inputPrompts,
      selectedOption,
      editableContentPrompts: editableContentPrompts!,
      fileAttachment,
    });

    // const promptVariables = inputPrompts?.map((prompt: any) => {
    //   const { value, tool } = prompt;
    //   return {
    //     [prompt.key]: {
    //       value,
    //       tool,
    //     },
    //   };
    // });

    // const promptVariablesString = JSON.stringify(promptVariables);

    // const instruction = inputPrompts?.map((prompt: any) => {
    //   const { key } = prompt;
    //   return `{{${key}}}`;
    // });

    const formData = new FormData();
    formData.append('role', role);
    formData.append('instructions', `${payloads.instruction}`);
    formData.append('reference_files', `${referenceFileIds}`);
    formData.append(
      'prompt_variables',
      JSON.stringify(payloads.promptVariables),
    );
    Array.from(fileAttachment).forEach((file) => {
      if (file && !file.type.startsWith('video/')) {
        formData.append('files', file);
      }
    });
    formData.append('videos', s3url as any);

    formData.append('access_token', userData?.token as string);
    formData.append('user_id', userData?._id!);

    xhr.open('POST', BUBOY.AGENTS.LLM.TEST_PROMPT);
    setBotResponse({
      isTyping: true,
      isFetching: true,
    });

    // if (textAreaRef.current) {
    //   setUserMessage(textAreaRef.current.value);
    //   textAreaRef.current.value = '';
    // }

    xhr.onprogress = (event: any) => {
      setBotResponse({
        isFetching: false,
      });

      if (event.currentTarget.status === 500) {
        setBotResponse({
          isTyping: false,
        });
      }

      if (event.currentTarget.status === 400) {
        // const response = JSON.parse(xhr.responseText);
        // const errorMessage: string = response.message;
        // const errorMessageToCatch = 'The document';

        setBotResponse({
          isTyping: false,
        });
      }

      if (xhr.responseText.includes('{"data": [')) {
        const splitText = xhr.responseText.split('}{');
        const cleanText = splitText.map((item) =>
          item
            .replace(`"content": "`, '')
            .replace(/"$/, '')
            .replace('{', '')
            .replace('}', '')
            .replace('\\"', '"')
            .replace('\\n\\n', '\n\n')
            .replace('\\n', '\n'),
        );

        const finalText = cleanText.join('').replace(/"$/, '');
        const joinText = finalText.replace(/\\u([\dA-Fa-f]{4})/g, (_, p1) => {
          return String.fromCharCode(parseInt(p1, 16));
        });

        const index = joinText.indexOf('"data": [');

        // If the specified text is found, remove characters starting from that position
        if (index !== -1) {
          setBotResponse({
            chatJoinedTextResponse: joinText.substring(0, index),
          });
        }

        // If the specified text is not found, return the original string

        setTimeout(() => {
          setBotResponse({
            isTyping: false,
          });
        }, 1000);
      } else {
        const splitText = xhr.responseText.split('}{');
        const cleanText = splitText.map((item) =>
          item
            .replace(`"content": "`, '')
            .replace(/"$/, '')
            .replace('{', '')
            .replace('}', '')
            .replace('\\"', '"')
            .replace('\\n\\n', '\n\n')
            .replace('\\n', '\n'),
        );

        const finalText = cleanText.join('').replace(/"$/, '');
        const joinText = finalText.replace(/\\u([\dA-Fa-f]{4})/g, (_, p1) => {
          return String.fromCharCode(parseInt(p1, 16));
        });

        setBotResponse({
          chatJoinedTextResponse: joinText,
        });
      }
    };

    // xhr.onerror = () => {
    //   setIsPromptError(true);
    // };

    xhr.send(formData);

    // toast({
    //   variant: 'destructive',
    //   title: toastLang.error,
    //   description: errorLang.fillRequiredFields,
    // });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleTestPromptSubmit();
    }
  };

  return (
    <div
      className={cn(
        ' h-full bg-green-500/0 flex flex-col ',
        isEmbeded && 'h-full',
      )}
    >
      <div
        className="sticky top-0 z-10 flex px-4 pt-4 pb-2 bg-white border-0 border-b border-black"
        style={{ borderColor: frameThemeFromParams! }}
      >
        <div className="min-w-0">
          <p className="w-full font-semibold truncate bg-red-500/0">{name}</p>
          <p title={description} className="line-clamp-2 text-[.85rem]">
            {description}
          </p>
        </div>

        <div className="rounded-full bg-red-500/0 flex flex-shrink-0 justify-center items-center w-[2.5rem] h-fit">
          <img
            className="rounded-full aspect-square w-[4rem]"
            src={avatar}
            alt="bot avatar"
          />
        </div>
      </div>
      <ul className="px-4 mt-3 mb-3 space-y-3 scrollbar bg-red-500/0">
        <div>
          <InstructBotObjectives isEmbed objectiveInput={prompts} />
          {/* <InstructBotObjectives isEmbed objectiveInput={prompts} /> */}
          {/* <InstructBotObjectives isEmbed objectiveInput={prompts} />
          <InstructBotObjectives isEmbed objectiveInput={prompts} />
          <InstructBotObjectives isEmbed objectiveInput={prompts} />
          <InstructBotObjectives isEmbed objectiveInput={prompts} /> */}
        </div>
      </ul>

      <div
        className="sticky bottom-0 z-10 px-4 py-2 mt-auto bg-white border-0 border-t border-black"
        style={{ borderColor: frameThemeFromParams! }}
      >
        <Button
          id="generate-button-prompts"
          disabled={
            inputValues.length === 0 ||
            inputValues.some((value) => !value) ||
            botResponse.isFetching ||
            botResponse.isTyping
          }
          onKeyDown={onKeyDown}
          onClick={handleTestPromptSubmit}
          className="flex-shrink-0 w-fit"
          style={{
            ...(buttonStyle === 'filled' && {
              backgroundColor:
                themeColor! === '#EBEAE9' ? '#E05044' : themeColor!,
            }),
            ...(buttonStyle === 'outline' && {
              backgroundColor: 'transparent',
              color: themeColor! === '#EBEAE9' ? '#E05044' : themeColor!,
              border: `2px solid ${themeColor! === '#EBEAE9' ? '#E05044' : themeColor!}`,
            }),
          }}
        >
          Generate
        </Button>
      </div>
    </div>
  );
};

export default PromptsPanel;
