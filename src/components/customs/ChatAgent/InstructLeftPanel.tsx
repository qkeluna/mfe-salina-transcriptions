/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-plusplus */
/* eslint-disable no-param-reassign */
/* eslint-disable react/no-array-index-key */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-underscore-dangle */
import defaultAvatar from '@/assets/defaultAvatar.png';
import { Button } from '@/components/ui';
import useChatHooks from '@/hooks/useChatHooks';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { Icon } from '@iconify/react';
import { Avatar, AvatarFallback, AvatarImage } from '@radix-ui/react-avatar';
import { useEffect, useMemo } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
// import { RadioGroup, RadioGroupItem } from '@/components/ui/radio';
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from '@/components/ui/select';
// import Wrench2 from '@/assets/icons/Wrench2';

import { ArrowDownHalfTriangle } from '@/assets/icons';
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumbs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { generateInstructbotPayload } from '@/lib/helpers/stringHelpers';
import { useAuthStore } from '@/zustand/stores/authStore';
import useInstructBotFileStore from '@/zustand/stores/instructBotFileStore';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { SlashIcon } from '@radix-ui/react-icons';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import Heading from '../Typography/Heading';
import { Flex } from '../Wrappers';
import InstructBotObjectives from './InstructBot/InstructBotObjectives';

interface Props {
  agentDetails: IAgent;
}

const InstructLeftPanel = ({ agentDetails }: Props) => {
  // const [prompts, setPrompts] = useState<any[]>();
  const { handleBuboyChat, handlePromptStats } = useChatHooks();
  const { chat, setChat, setBuboyResponse } = useChatStore([
    'chat',
    'setChat',
    'setBuboyResponse',
  ]);
  const { setShowAgentSidebar } = useMainStore(['setShowAgentSidebar']);
  const { currentThreadId } = useAgentListStore(['currentThreadId']);
  const {
    setInputValues,
    prompts,
    setPrompts,
    selectedOption,
    inputValues,
    setTime,
  } = useInstructBotStore();
  const { fileAttachment, s3url } = useInstructBotFileStore();
  const { user } = useAuthStore();
  const { pathname, state: locationState } = useLocation();
  let mutableState = locationState;
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();

  // const agent = searchParams.get('agent');
  const chatThreadId = searchParams.get('chatThreadId');
  const id = searchParams.get('agentId');

  // const [inputValues, setInputValues] = useState<string[]>([]);
  // const [selectOpt, setSelectOpt] = useState('');
  // const [selectedTools, setSelectedTools] = useState<Array<string | null>>([]);

  // const capitalizeWithSpace = (str: string) => {
  //   return str
  //     .split(/(?=[A-Z])/)
  //     .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
  //     .join(' ');
  // };

  const inputs = useMemo(() => {
    if (Array.isArray(agentDetails?.prompt_variables)) {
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

  // const inputs = useMemo(() => {
  //   const promptVariables = agentDetails?.prompt_variables?.[0] || {};
  //   const keys = Object.values(promptVariables);
  //   const values = Object.values(promptVariables);

  //   const mapInputs = keys.map((key, index) => {
  //     return {
  //       key,
  //       value: values[index],
  //     };
  //   });

  //   return mapInputs;
  // }, [agentDetails?.prompt_variables]);

  // Create an array of key-value pair objects using the map function
  // const keyValuePairs = Object.entries(agentDetails?.prompt_variables).map(
  //   ([key, value]) => ({
  //     key,
  //     value,
  //   }),
  // );

  // console.log(keyValuePairs, Object.entries(agentDetails?.prompt_variables));

  // console.log(agentDetails?.prompt_variables);
  // console.log(inputs);

  // const removeElement = (text: string, promptVariables: any[]) => {
  //   const div = document.createElement('div');
  //   div.innerHTML = text;

  //   promptVariables.forEach((prompt) => {
  //     const valueToReplace = `{{${prompt.key}}}`;
  //     div.querySelectorAll('span').forEach((span) => {
  //       if (span.textContent?.trim() === valueToReplace) {
  //         span.textContent = valueToReplace;
  //       }
  //     });
  //   });

  //   let textContent = div.textContent || '';
  //   textContent = textContent.replace(/(\r\n|\n|\r)/gm, ' ');
  //   textContent = textContent.trim();

  //   return textContent;
  // };

  const handleGenerate = () => {
    const now = new Date();
    const minutesAgo = Math.floor(
      (new Date().getTime() - now.setMinutes(now.getMinutes() - 1)) / 60000,
    );

    if (minutesAgo < 60) {
      setTime('Just now');
    } else {
      const formattedTime = new Date()
        .toISOString()
        .replace('T', ' ')
        .substring(0, 19);
      setTime(formattedTime);
    }

    const finalPrompt: string = agentDetails?.prompt! || '';

    if (!finalPrompt) return;

    const modifiedPrompt = generateInstructbotPayload({
      editableContentPrompts: finalPrompt,
      prompts,
      selectedOption,
      fileAttachment,
    });

    // console.log(a);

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

    // prompt_variables
    // const promptVariables = prompts?.map((prompt, _) => {
    //   let variableValue = prompt.value;
    //   const selectedTool = prompt.tool;

    //   if (prompt.mode === 'multipleChoice') {
    //     variableValue = selectedOption;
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

    // const promptVariables = prompts?.map((prompt) => {
    //   const { value, tool } = prompt;
    //   return {
    //     [prompt.key]: {
    //       value,
    //       tool,
    //     },
    //   };
    // });

    const payloads = {
      message: modifiedPrompt.instruction,
      chat_thread_id: currentThreadId,
      agent_id: agentDetails?._id!,
      user_id: user?._id!,
      prompt_variables: modifiedPrompt.promptVariables || [],
      fileAttachment,
      s3url,
    };
    setBuboyResponse('');
    setChat({ ...chat, instruchPanelActive: 'result', buboyBotIsTyping: true });
    setShowAgentSidebar(false);
    handleBuboyChat(payloads);
    handlePromptStats(agentDetails?._id!);
  };

  useEffect(() => {
    if (inputs) {
      setPrompts(inputs);
      setInputValues(inputs.map(() => ''));
    }
  }, [inputs]);

  return (
    <Flex className="flex-col w-full h-full gap-4 pt-4 overflow-x-hidden">
      {pathname.includes('/agents') && (
        <div className="flex items-center w-full gap-3 px-4">
          <Breadcrumb className="min-w-0">
            <BreadcrumbList className="flex items-center gap-4 text-lg font-semibold flex-nowrap ">
              <BreadcrumbItem className="min-w-0 gap-4">
                {mutableState?.prevPath ? (
                  <>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        id="toggle-menu-button-instruct-agents"
                        className="flex items-center gap-1 hover:bg-gray-200 rounded-full p-1 duration-300"
                      >
                        <BreadcrumbEllipsis className="h-4 w-4 text-textPrimary-400" />
                        <span className="sr-only">Toggle menu</span>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="start"
                        className="w-24 min-w-0"
                      >
                        <DropdownMenuItem
                          id="my-agents-item-instruct"
                          className="flex justify-center p-0 cursor-pointer"
                          onClick={() => {
                            navigate(`${MAIN_ROUTES.AGENTS.MY_AGENTS}`);
                          }}
                        >
                          My Agents
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <BreadcrumbSeparator>
                      <SlashIcon className="text-textPrimary-500" />
                    </BreadcrumbSeparator>
                    <BreadcrumbItem className="min-w-0">
                      <BreadcrumbLink
                        className="w-full truncate cursor-pointer hover:underline text-textPrimary-500"
                        onClick={() => {
                          if (mutableState?.prevPath) {
                            navigate(mutableState?.prevPath);
                          }
                          mutableState = '';
                        }}
                      >
                        {ellipseText(mutableState?.prevPathName, 15)}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                  </>
                ) : (
                  <BreadcrumbLink
                    className="cursor-pointer hover:underline text-textPrimary-500"
                    onClick={() => navigate(`${MAIN_ROUTES.AGENTS.MY_AGENTS}`)}
                  >
                    My Agents
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>

              <BreadcrumbSeparator>
                <SlashIcon className="text-textPrimary-500" />
              </BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbLink className="cursor-default text-nowrap hover:underline text-text-paragraph">
                  {ellipseText(agentDetails?.agent_name!, 50)}
                </BreadcrumbLink>
                {user._id === agentDetails?.user_id && (
                  <BreadcrumbLink>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        id="toggle-menu-button-instruct"
                        className="flex items-center gap-1 p-1 duration-300 rounded-full hover:bg-gray-200"
                      >
                        <ArrowDownHalfTriangle className="w-4 h-4 text-textPrimary-400" />
                        <span className="sr-only">Toggle menu</span>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="start"
                        className="w-24 min-w-0"
                      >
                        <DropdownMenuItem
                          id="edit-agent-item-instruct"
                          className="flex justify-center p-0 cursor-pointer"
                          onClick={() => {
                            window.location.href = `${MAIN_ROUTES.AGENTS.VIEW_INSTRUCT_BOT}?agent=${id}&thread=${chatThreadId}`;
                          }}
                        >
                          Edit Agent
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      )}

      <div className="w-full px-4">
        <div className="flex items-center w-full gap-3 p-3 bg-home-card rounded-md">
          <div className="flex items-center flex-shrink-0">
            <Avatar className="w-10 h-10">
              <span className="inner-shadow-avatar">
                <AvatarImage
                  src={
                    agentDetails?.avatar ? agentDetails?.avatar : defaultAvatar
                  }
                  className="rounded-full"
                />
              </span>
              <AvatarFallback className="flex items-center justify-center w-10 h-10 bg-white border rounded-full border-black/30">
                <Icon icon="svg-spinners:3-dots-fade" />
              </AvatarFallback>
            </Avatar>
          </div>

          <div className="flex min-w-0">
            <Heading
              title={agentDetails?.agent_name}
              className="relative w-full font-semibold truncate"
              level={4}
            >
              {agentDetails?.agent_name!}
            </Heading>
            {/* <SubHeading className="text-xs break-words line-clamp-2">
              {agentDetails?.agent_description!}
            </SubHeading> */}
          </div>
        </div>
      </div>

      {/* <img src={agentDetails?.avatar!} alt="" blur />  */}
      <div
        className={`h-[calc(100vh-280px)] scrollbar p-0 w-full ${
          pathname.includes('/shared') && 'h-[calc(100vh-231px)] scrollbar'
        }`}
      >
        <div className="pl-4 pr-2">
          <InstructBotObjectives objectiveInput={inputs || []} />
        </div>
      </div>

      <div className="fixed flex items-center justify-between w-full px-4 bottom-6">
        <Button
          variant="default"
          size="sm"
          id="instruct-bot-generate"
          disabled={
            chat.buboyBotIsTyping || inputValues.some((value) => !value)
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

export default InstructLeftPanel;
