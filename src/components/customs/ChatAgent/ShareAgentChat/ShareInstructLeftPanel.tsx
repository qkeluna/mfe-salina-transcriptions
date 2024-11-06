/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-param-reassign */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-underscore-dangle */
import { Button } from '@/components/ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import useChatHooks from '@/hooks/useChatHooks';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
// import {
//   HoverCard,
//   HoverCardContent,
//   HoverCardTrigger,
// } from '@radix-ui/react-hover-card';
import defaultAvatar from '@/assets/defaultAvatar.png';
import { toast } from '@/components/ui/use-toast';
import { generateInstructbotPayload } from '@/lib/helpers/stringHelpers';
import { Register } from '@/pages/auths';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useAuthStore } from '@/zustand/stores/authStore';
import useInstructBotFileStore from '@/zustand/stores/instructBotFileStore';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { Icon } from '@iconify/react';
import { useEffect, useMemo } from 'react';
import Heading from '../../Typography/Heading';
import { Flex } from '../../Wrappers';
import InstructBotObjectives from '../InstructBot/InstructBotObjectives';

interface Props {
  prompt: string;
  agentId: string;
  agentName: string;
  avatar: string;
  // agentDesc: string;
}

const ShareInstructLeftPanel = ({
  prompt,
  agentId,
  agentName,
  avatar,
  // agentDesc,
}: Props) => {
  const { handleBuboyChat, handlePromptStats } = useChatHooks();
  const { chat, setChat, agentDetails, setBuboyResponse } = useChatStore([
    'chat',
    'setChat',
    'agentDetails',
    'setBuboyResponse',
  ]);
  const { setShowAgentSidebar, setModalConfig } = useMainStore([
    'setShowAgentSidebar',
    'setModalConfig',
    'showPdfViewer',
  ]);
  const { currentThreadId } = useAgentListStore(['currentThreadId']);
  const { user } = useAuthStore();

  const { inputValues, setInputValues, prompts, setPrompts, selectedOption } =
    useInstructBotStore();
  const { fileAttachment, s3url } = useInstructBotFileStore();

  const inputs = useMemo(() => {
    if (Array.isArray(agentDetails?.prompt_variables)) {
      // Check if prompt_variables is an array
      const combinedKeyValuePair = agentDetails?.prompt_variables.map(
        (item) => ({
          key: item.display_name,
          value: item.value,
          mode: item.mode,
          tool: item.tools,
        }),
      );
      return combinedKeyValuePair;
    }
    return [];
  }, [agentDetails?.prompt_variables]);

  // const removeElement = (text: string) => {
  //   const splittedText = text.split('&nbsp;');

  //   const textFinal = splittedText.filter((splitText) =>
  //     !splitText.includes('span') ? splitText : '',
  //   );

  //   const combineTextArray = prompts?.map((promptText, idx) => {
  //     return `${textFinal?.[idx] || ''} ${promptText.value}`;
  //   });

  //   return combineTextArray?.join(' ');
  // };

  const handleGenerate = () => {
    const finalPrompt: string = prompt || '';

    if (!finalPrompt) return;

    const modifiedPrompt = generateInstructbotPayload({
      editableContentPrompts: finalPrompt,
      prompts,
      selectedOption,
      fileAttachment,
    });

    // const div = document.createElement('div');
    // div.innerHTML = finalPrompt;

    // div.querySelectorAll('span').forEach((span, index) => {
    //   if (prompts && prompts[index]) {
    //     const { key } = prompts[index];
    //     span.textContent = `{{${key}}}`;
    //   }
    // });

    // let modifiedPrompt = div.textContent || '';
    // modifiedPrompt = modifiedPrompt.replace(/(\r\n|\n|\r)/gm, ' ');
    // modifiedPrompt = modifiedPrompt.trim();

    const sentMessagesCount = parseInt(
      localStorage.getItem('sentMessages') || '0',
      10,
    );

    if (!user.is_user_verified && sentMessagesCount >= 3) {
      setModalConfig({
        modalOpen: true,
        modalChildren: <Register />,
        modalClass: 'w-[min(90%,26rem)] overflow',
      });
      toast({
        variant: 'destructive',
        title: 'Please register to continue.',
        description: 'You need to register to generate more messages.',
      });
      return;
    }

    // const promptVariables = prompts?.map((prompt, i) => {
    //   let variableValue = prompt.value;
    //   const selectedTool = selectedTools[i];

    //   if (prompt.mode === 'multipleChoice') {
    //     variableValue = selectOpt;
    //   }

    //   if (selectedTool === undefined) {
    //     selectedTool === null;
    //   }

    //   return {
    //     [prompt.key]: {
    //       value: variableValue,
    //       tool: selectedTool || null,
    //     },
    //   };
    // });

    const payloads = {
      message: modifiedPrompt.instruction,
      chat_thread_id: currentThreadId,
      agent_id: agentId,
      user_id: user?._id!,
      prompt_variables: modifiedPrompt.promptVariables || [],
      fileAttachment,
      s3url,
    };
    setBuboyResponse('');
    setChat({ ...chat, instruchPanelActive: 'result', buboyBotIsTyping: true });
    setShowAgentSidebar(false);
    handleBuboyChat(payloads);
    localStorage.setItem('sentMessages', (sentMessagesCount + 1).toString());
    handlePromptStats(agentId);
  };

  useEffect(() => {
    if (inputs) {
      setPrompts(inputs);
      setInputValues(inputs.map(() => ''));
    }
  }, [inputs]);

  return (
    <Flex className="flex-col w-full h-full gap-4 pt-4 ">
      <div className="w-full px-4">
        <Flex
          variant="startCentered"
          className="w-full gap-4 p-3 bg-home-card rounded-md"
        >
          <div className="flex items-center flex-shrink-0">
            <Avatar className="w-10 h-10 ">
              <span className="inner-shadow-avatar">
                <AvatarImage
                  src={avatar || defaultAvatar}
                  className="rounded-full"
                />
              </span>
              <AvatarFallback className="flex items-center justify-center w-full bg-white border rounded-full">
                <Icon icon="svg-spinners:3-dots-fade" />
              </AvatarFallback>
            </Avatar>
          </div>

          <div className="grid">
            <Heading
              className="w-full font-semibold break-all truncate"
              level={4}
            >
              {ellipseText(agentName, chat.instructChatActive ? 15 : 35) ||
                '[Agent Name]'}
            </Heading>
            {/* <SubHeading className="text-xs line-clamp-2">
              {agentDesc}
            </SubHeading> */}
          </div>
        </Flex>
      </div>
      <div className="overflow-auto h-[calc(100vh-260px)] scrollbar w-full">
        <div className="pl-4 pr-2">
          <InstructBotObjectives objectiveInput={inputs || []} />
        </div>
      </div>

      <div className="fixed flex items-center justify-between w-full pl-4 bottom-6">
        <Button
          variant="default"
          size="sm"
          id="instruct-bot-generate"
          disabled={
            inputValues.some((value) => !value) || chat.buboyBotIsTyping
          }
          onClick={handleGenerate}
          className="py-0"
        >
          Generate
        </Button>
      </div>
    </Flex>
  );
};

export default ShareInstructLeftPanel;
