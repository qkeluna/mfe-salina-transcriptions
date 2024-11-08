/* eslint-disable no-underscore-dangle */
import { InfoCircleFilled } from '@/assets/icons';
import { Button, Label } from '@/components/ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import useChatHooks from '@/hooks/useChatHooks';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { getInitials } from '@/lib/helpers/getInitials';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@radix-ui/react-hover-card';
import { useEffect, useMemo, useState } from 'react';
import Heading from '../Typography/Heading';
import { Flex } from '../Wrappers';

const InstructLeftPanel = () => {
  const [prompts, setPrompts] = useState<any[]>();
  const { handlePromptStats } = useChatHooks();
  const { agentDetails, chat, setChat } = useChatStore([
    'agentDetails',
    'chat',
    'setChat',
  ]);
  const { setShowAgentSidebar, showAgentSidebar } = useMainStore([
    'setShowAgentSidebar',
    'showAgentSidebar',
  ]);

  const inputs = useMemo(() => {
    const promptObject = agentDetails?.prompt_variables || {};
    const keys: string[] = Object.keys(promptObject);
    const values: string[] = Object.values(promptObject);

    const mapInputs = keys?.map((key, index) => {
      return {
        key,
        value: values[index],
      };
    });
    return mapInputs;
  }, [agentDetails?.prompt_variables]);

  const removeElement = (text: string) => {
    const splittedText = text.split('&nbsp;');

    const textFinal = splittedText.filter((splitText) =>
      !splitText.includes('span') ? splitText : '',
    );

    const combineTextArray = prompts?.map((promptText, idx) => {
      return `${textFinal?.[idx] || ''} ${promptText.value}`;
    });

    return combineTextArray?.join(' ');
  };

  const handleGenerate = () => {
    const finalPrompt: string = removeElement(agentDetails?.prompt!) || '';

    if (!finalPrompt) return;

    // const payloads = {
    //   message: finalPrompt,
    //   chat_thread_id: agentDetails?.chat_thread_id!,
    //   agent_id: agentDetails?._id!,
    // };
    setChat({ ...chat, instruchPanelActive: 'result', buboyBotIsTyping: true });
    setShowAgentSidebar(false);
    // handleBuboyChat(payloads);
    handlePromptStats(agentDetails?._id!);
  };

  useEffect(() => {
    setPrompts(inputs);
  }, [inputs]);

  return (
    <Flex className="flex-col w-full h-full gap-4 p-4">
      <Flex variant="betweenCentered">
        <Heading
          className="font-semibold max-h-[200px] max-w-[600px] break-all truncate"
          level={4}
        >
          {ellipseText(
            agentDetails?.agent_name || '',
            chat.instructChatActive ? 15 : 50,
          ) || '[Agent Name]'}
        </Heading>

        <Avatar className="w-8 h-8">
          <AvatarImage asChild src={agentDetails?.avatar!}>
            <img src={agentDetails?.avatar!} alt="" />
          </AvatarImage>
          <AvatarFallback className="flex items-center justify-center w-full bg-white border">
            {getInitials(agentDetails?.agent_name || 'Buboy')}
          </AvatarFallback>
        </Avatar>
      </Flex>
      <Flex className="relative flex-col h-full gap-2 px-1 pb-1 overflow-auto scrollbar">
        {prompts?.map((input: any, index) => {
          return (
            <div key={input.key} className="flex flex-col w-full h-full gap-2">
              <Label
                htmlFor="prompt"
                className="flex items-center w-full gap-2"
              >
                {ellipseText(input.key, 30)}
                <HoverCard>
                  <HoverCardTrigger>
                    <InfoCircleFilled
                      height={16}
                      width={16}
                      color="#033158"
                      className="cursor-pointer"
                    />
                  </HoverCardTrigger>
                  <HoverCardContent className="max-w-[300px] bg-black text-white rounded-md p-2 break-all">
                    {input.key}
                  </HoverCardContent>
                </HoverCard>
              </Label>
              <Textarea
                id={`instruct-bot-prompts-${index}`}
                value={input.value}
                onChange={(e) =>
                  setPrompts((prev) => {
                    const modifiedEmployees = prev?.map((obj, idx) => {
                      if (idx === index) {
                        return { ...obj, value: e.target.value };
                      }
                      return obj;
                    });

                    return modifiedEmployees;
                  })
                }
                className="h-full"
              />
            </div>
          );
        })}
      </Flex>
      <div className="flex items-center justify-between w-full">
        <Button
          id="instruct-bot-generate"
          disabled={chat.buboyBotIsTyping}
          onClick={handleGenerate}
        >
          Generate
        </Button>
        {!chat.instructChatActive ? (
          <Button
            id="change-agent-button-instruct"
            variant="outline"
            onClick={() => {
              setShowAgentSidebar(!showAgentSidebar);
              // setChat({
              //   ...chat,
              //   instructChatActive: true,
              //   chatWithAgentsNavActive: 'chat',
              // });
            }}
          >
            Change agent
          </Button>
        ) : null}
      </div>
    </Flex>
  );
};

export default InstructLeftPanel;
