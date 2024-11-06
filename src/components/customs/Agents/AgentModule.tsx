/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { agentServices } from '@/dataServices/buboy/agentServices';

import { abbreviateNumber } from '@/lib/helpers/numberFormat';
import { Avatar, AvatarFallback, AvatarImage } from '@radix-ui/react-avatar';
import { Plus } from 'lucide-react';
import { AiOutlineLike, AiOutlineUser } from 'react-icons/ai';
import { ImEmbed } from 'react-icons/im';
import { IoIosLink, IoLogoFacebook, IoLogoTwitter } from 'react-icons/io';
// import { IoChevronBackOutline, IoChevronForwardOutline } from 'react-icons/io5';
import {
  PiEyeLight,
  PiRocketLaunchLight,
  PiShareNetwork,
} from 'react-icons/pi';
import { useNavigate } from 'react-router-dom';
// import { useState } from 'react';
// import { Like } from '@/assets/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tabs } from '@/components/ui/tabs';
import useChatHooks from '@/hooks/useChatHooks';
import { copyText } from '@/lib/helpers/copyText';
import {
  IAddAgentRequestPayload,
  IShareAgentRequestPayload,
} from '@/lib/typings/IAgentShare';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { TabsContent, TabsList, TabsTrigger } from '@radix-ui/react-tabs';
import { useMutation } from 'react-query';
// import { LinkedinShareButton } from 'react-share';
import defaultAvatar from '@/assets/defaultAvatar.png';
import LikeButton from '@/assets/icons/LikeButton';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { Icon } from '@iconify/react';
import { useState } from 'react';
import AgentModuleSkeleton from '../Skeletons/AgentModuleSkeleton';
import { Flex } from '../Wrappers';
import AgentModuleCard from './AgentModuleCard';

interface Props {
  agents: IAgent[];
  refetch?: () => void;
  isAgentLoading?: boolean;
}

const AgentModule = ({ agents, refetch, isAgentLoading }: Props) => {
  const { shareAgents, addAgent, getAgentsList } = agentServices();
  const { isShareLoading } = useAgentListStore(['isShareLoading']);
  // const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { handleShareStats } = useChatHooks();
  // const { createChatThread } = chatThreadService();

  const [shareLink, setShareLink] = useState('');
  const [inMyAgents, setInMyAgents] = useState(false);
  const [isCheckingList, setIsCheckingList] = useState(false);

  // const shareid = searchParams.get('share_id');
  // const hide = searchParams.get('agent');

  const { user } = useAuthStore();

  const handleShareButtonClick = async (payload: IShareAgentRequestPayload) => {
    try {
      const response = await shareAgents({ share_id: agents[0].share_id });

      if (response.success) {
        const url = `${window.location.origin}/shared?agent=${payload.agent_type}&agentId=${response.data[0].agent[0]._id}&share_id=${response.data[0].share_id}`;
        copyText(url, 'Agent Link Copied!');
        setShareLink(url);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const checkAgentsList = async () => {
    if (agents.length === 0 || !user._id) return;

    try {
      const response = await getAgentsList({
        agent_id: agents.length > 0 ? agents[0]._id : '',
        user_id: user._id,
      });

      setInMyAgents(response.is_added);
    } catch (error) {
      console.error(error);
    } finally {
      setIsCheckingList(false);
    }
  };

  const { mutateAsync: addAgentMutation } = useMutation(addAgent);

  const handleAddAgentToList = async (payload: IAddAgentRequestPayload) => {
    try {
      setIsCheckingList(true);
      await addAgentMutation(payload);
      const action = payload.method === 'add' ? 'added' : 'removed';
      toast({
        variant: 'success',
        title: 'Success',
        description: `Agent ${action} successfully!`,
      });

      checkAgentsList();

      if (payload.method === 'remove' && !inMyAgents) {
        if (refetch) {
          refetch();
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  // useEffect(() => {
  //   if (agents.length > 0 && agents[0].shared_with?.includes(user._id)) {
  //     setInMyAgents(true);
  //   }
  // }, []);

  // const [isDisabled, setIsDisabled] = useState<boolean>(false);

  // const disableAddToList = (agent: IAgent) => {
  //   if (agent?.shared_with && agent.shared_with.includes(agent.user_id)) {
  //     setIsDisabled(true);
  //   }
  // };

  return (
    <div
      className={`xl:w-[380px] w-[300px]  bg-home-card m-0 h-full rounded-r-md border-l border-stroke-card  `}
    >
      <div
        className={`${
          agents.length > 0
            ? agents[0].agent_type === 'chat_bot'
              ? 'h-[calc(100vh-163px)]'
              : 'h-[calc(100vh-200px)]'
            : ''
        } overflow-y-auto overflow-x-hidden scrollbar p-4`}
      >
        {isAgentLoading ? (
          <div className="w-full overflow-y-hidden">
            <AgentModuleSkeleton />
          </div>
        ) : (
          <div>
            <Flex className="gap-3 pb-2 w-full items-center">
              <Avatar className="w-10 h-10 flex-shrink-0">
                <span className="inner-shadow-avatar">
                  <AvatarImage
                    src={
                      agents.length > 0 && agents[0].avatar
                        ? (agents[0].avatar as string)
                        : defaultAvatar
                    }
                    className="rounded-full"
                  />
                </span>
                <AvatarFallback className="flex items-center rounded-full justify-center  bg-background-main w-10 h-10 border border-black/30">
                  <Icon icon="svg-spinners:3-dots-fade" />
                </AvatarFallback>
              </Avatar>
              <div className="grid space-y-1 w-full">
                <p className="font-bold text-lg truncate">
                  {agents.length > 0 ? agents[0].agent_name : ''}
                </p>
                <p className="flex gap-2 text-sm truncate w-full">
                  <AiOutlineUser size={15} />
                  <span className="-mt-[2px] truncate w-full">
                    {agents.length > 0 ? agents[0].created_by : ''}
                  </span>
                </p>
              </div>
            </Flex>
            <div className="flex flex-col gap-2">
              <p
                title={agents.length > 0 ? agents[0].agent_description : ''}
                className="text-xs line-clamp-5 break-words"
              >
                {agents.length > 0 ? agents[0].agent_description : ''}
              </p>
              <p
                className={cn(
                  'text-xs border-2 px-3 py-0.5 w-fit rounded-md',
                  agents.length > 0
                    ? agents[0].agent_type === 'chat_bot'
                      ? 'text-[#7D29D1] border-[#7D29D1] bg-[#F1E6FC]'
                      : 'text-[#1462EC] border-[#1462EC] bg-[#E6ECFC]'
                    : '',
                )}
              >
                {agents.length > 0
                  ? agents[0].agent_type === 'chat_bot'
                    ? 'Chat'
                    : 'Instruct'
                  : ''}
              </p>
            </div>

            {/* embed and add to list button */}
            <Flex variant="centered" className="justify-between py-4">
              <div className="flex gap-1">
                {inMyAgents ||
                (agents.length > 0 &&
                  agents[0].shared_with?.includes(user._id)) ? (
                  <Flex className="gap-1">
                    <Button
                      id="remove-button-agent"
                      variant="outline"
                      size="sm"
                      className={`bg-background-main ${
                        user?._id ===
                          (agents.length > 0 ? agents[0].user_id : '') &&
                        'hidden'
                      }`}
                      onClick={() =>
                        handleAddAgentToList({
                          agent_id: [agents.length > 0 ? agents[0]._id : ''],
                          method: 'remove',
                        })
                      }
                      disabled={isCheckingList}
                    >
                      <p className="flex items-center">Remove</p>
                    </Button>
                    <Button
                      id="view-agents-button-agent"
                      variant="outline"
                      size="sm"
                      className={`bg-background-main ${
                        user?._id ===
                          (agents.length > 0 ? agents[0].user_id : '') &&
                        'hidden'
                      }`}
                      onClick={() => {
                        window.location.href = MAIN_ROUTES.AGENTS.MY_AGENTS;
                      }}
                    >
                      <p className="flex items-center">View My Agents</p>
                    </Button>
                  </Flex>
                ) : (
                  <Button
                    id="add-agents-button-agent"
                    variant="outline"
                    size="sm"
                    className={`bg-background-main hover:bg-hover-card hover:text-text-paragraph border-stroke-card ${
                      (user?._id ===
                        (agents.length > 0 ? agents[0].user_id : '') &&
                        'hidden') ||
                      (agents.length > 0 &&
                        agents[0].shared_with?.includes(user._id) &&
                        'hidden')
                    }`}
                    onClick={() =>
                      handleAddAgentToList({
                        agent_id: [agents.length > 0 ? agents[0]._id : ''],
                        method: 'add',
                      })
                    }
                    disabled={isCheckingList}
                  >
                    <p className="flex items-center gap-1">
                      <Plus size={15} />
                      Add to list
                    </p>
                  </Button>
                )}

                <DropdownMenu>
                  <DropdownMenuTrigger
                    id="share-dropdown-agent"
                    className="flex items-center border border-stroke-card shadow-sm justify-center bg-background-main hover:bg-hover-card px-3 py-1.5 font-medium text-text-paragraph text-xs duration-300 rounded-md "
                  >
                    <PiShareNetwork size={15} className="mr-2" />
                    Share
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="start"
                    className=" text-gray-700 p-1"
                  >
                    <DropdownMenuItem
                      id="copy-link-item-agent"
                      className="text-xs gap-2 bg-background-main hover:bg-hover-card hover:text-text-paragraph"
                      onClick={() => {
                        handleShareButtonClick({
                          share_id: agents[0].share_id,
                          agent_type: agents[0].agent_type,
                        });
                        handleShareStats(agents[0]._id);
                      }}
                    >
                      <IoIosLink size={15} /> Copy link
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      id="share-on-twitter-item-agent"
                      className="text-xs gap-2 bg-background-main text-text-paragraph"
                    >
                      <a
                        className="flex gap-2"
                        href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(
                          shareLink,
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          handleShareButtonClick({
                            share_id: agents[0].share_id,
                            agent_type: agents[0].agent_type,
                          });
                          handleShareStats(agents[0]._id);
                        }}
                      >
                        <IoLogoTwitter size={15} /> Share on Twitter
                      </a>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      id="share-on-facebook-item-agent"
                      className="text-xs gap-2 flex bg-background-main text-text-paragraph"
                    >
                      <a
                        className="flex gap-2"
                        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                          shareLink,
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          handleShareButtonClick({
                            share_id: agents[0].share_id,
                            agent_type: agents[0].agent_type,
                          });
                          handleShareStats(agents[0]._id);
                        }}
                      >
                        <IoLogoFacebook size={15} /> Share on Facebook
                      </a>
                    </DropdownMenuItem>
                    {/* <DropdownMenuItem
                className="text-xs gap-2"
                onClick={() => {
                  handleShareStats(agents[0]._id);
                }}
              >
                <LinkedinShareButton className="flex gap-2" url={shareLink}>
                  <IoLogoLinkedin size={15} />
                  Share on LinkedIn
                </LinkedinShareButton>
              </DropdownMenuItem> */}
                  </DropdownMenuContent>
                </DropdownMenu>
                {user?._id === (agents.length > 0 ? agents[0].user_id : '') &&
                  agents[0].agent_type === 'chat_bot' && (
                    <Button
                      id="embed-button-agent"
                      // disabled
                      size="sm"
                      onClick={() =>
                        navigate(
                          `${MAIN_ROUTES.AGENTS.EMBED_CHAT_BOT_CUSTOMIZE}?agentId=${agents[0]._id}`,
                        )
                      }
                      className="bg-color-icon-main hover:bg-color-icon-main/70 duration-300"
                    >
                      <p className="flex items-center gap-2">
                        <ImEmbed size={15} />
                        Embed
                      </p>
                    </Button>
                  )}
              </div>

              <LikeButton
                agentId={agents.length > 0 ? agents[0]._id : ''}
                userId={agents.length > 0 ? agents[0].user_id : ''}
              />
            </Flex>
            {/* sharelink and api endpoint with agent statistics */}
            {agents.length > 0 ? (
              agents[0].agent_type === 'chat_bot' ? (
                <Tabs defaultValue="links" className="w-full rounded-md">
                  <TabsList className=" text-sm font-semibold w-fit p-1 mb-4 bg-home-card rounded-md">
                    <TabsTrigger
                      id="links-tab-agent"
                      value="links"
                      className="data-[state=active]:bg-background-main rounded-md py-1 px-3 data-[state=inactive]:text-[#71717A]"
                    >
                      Links
                    </TabsTrigger>
                    <TabsTrigger
                      id="files-tab-agent"
                      value="files"
                      className="data-[state=active]:bg-background-main rounded-md py-1 px-3 data-[state=inactive]:text-[#71717A] pointer-events-none opacity-30"
                    >
                      Files
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="links">
                    <div className="w-full">
                      <div className="space-y-3">
                        {agents[0].is_public === true && (
                          <div className="space-y-1">
                            <p className="font-semibold text-xs">Share link</p>
                            <Flex className="space-x-2 h-full items-center">
                              <p className="bg-background-main border-2 text-xs w-auto truncate border-stroke-card h-8 p-2 rounded-md">
                                {`${window.location.origin}/shared?agents=${agents[0].agent_type}&agentId`}
                              </p>
                              <Button
                                id="copy-link-button-agent"
                                variant="outline"
                                size="sm"
                                className="bg-background-main hover:bg-hover-card hover:text-text-paragraph"
                                disabled={isShareLoading}
                                onClick={() => {
                                  handleShareButtonClick({
                                    share_id: agents[0].share_id,
                                    agent_type: agents[0].agent_type,
                                  });
                                  handleShareStats(agents[0]._id);
                                }}
                              >
                                Copy link
                              </Button>
                            </Flex>
                          </div>
                        )}

                        {/* <div className="space-y-1">
                      <p className="font-semibold text-xs">API Endpoint</p>
                      <Flex className="space-x-2 h-full items-center">
                        <p className="bg-white border-2 text-xs w-full truncate border-stroke-card h-8 p-2 rounded-md">
                          <span>
                            {agents.length > 0 ? agents[0].commercial_url : ''}
                          </span>
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="bg-white"
                          onClick={() => {
                            copyText(
                              agents.length > 0 ? agents[0].commercial_url : '',
                              'API Endpoint link copied!',
                            );
                          }}
                        >
                          Copy link
                        </Button>
                      </Flex>
                    </div> */}
                      </div>
                      <div className="space-y-2 pt-3">
                        <p className="font-semibold text-sm">Overview</p>
                        <div className="gap-3 grid xl:grid-cols-2">
                          <AgentModuleCard
                            title="Missions"
                            icon={PiRocketLaunchLight}
                            count={
                              abbreviateNumber(
                                agents[0].agent_total_mission,
                              ) as number
                            }
                          />
                          <AgentModuleCard
                            title="Views"
                            icon={PiEyeLight}
                            count={
                              abbreviateNumber(
                                agents[0].agent_total_view,
                              ) as number
                            }
                          />
                          <AgentModuleCard
                            title="Shares"
                            icon={PiShareNetwork}
                            count={
                              abbreviateNumber(
                                agents[0].agent_total_share,
                              ) as number
                            }
                          />
                          <AgentModuleCard
                            title="Likes"
                            icon={AiOutlineLike}
                            count={
                              abbreviateNumber(
                                agents[0].agent_total_likes,
                              ) as number
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                  <TabsContent value="files">
                    <div className="bg-[#EAF1FB] p-4 rounded-md pb-8 h-[calc(100vh-420px)] scrollbar overflow-auto w-[334px]">
                      <div className="space-y-3">
                        <p className="text-xs">No files available</p>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              ) : (
                <div className="">
                  <div className="space-y-3">
                    {agents[0].is_public === true && (
                      <div className="space-y-1">
                        <p className="font-semibold text-xs">Share link</p>
                        <Flex className="space-x-2 h-full items-center">
                          <p className="bg-background-main border-2 text-xs w-auto truncate h-8 border-stroke-card p-2 rounded-md">
                            {`${window.location.origin}/shared?agents=${agents[0].agent_type}&agentId`}
                          </p>
                          <Button
                            id="copy-public-link-button-agent"
                            variant="outline"
                            size="sm"
                            className="bg-background-main border-stroke-card hover:bg-hover-card hover:text-text-paragraph"
                            disabled={isShareLoading}
                            onClick={() => {
                              handleShareButtonClick({
                                share_id: agents[0].share_id,
                                agent_type: agents[0].agent_type,
                              });
                              handleShareStats(agents[0]._id);
                            }}
                          >
                            Copy link
                          </Button>
                        </Flex>
                      </div>
                    )}

                    {/* <div className="space-y-1">
                  <p className="font-semibold text-xs">API Endpoint</p>
                  <Flex className="space-x-2 h-full items-center">
                    <p className="bg-white border-2 text-xs w-full truncate border-stroke-card h-8 p-2 rounded-md">
                      <span>
                        {agents.length > 0 ? agents[0].commercial_url : ''}
                      </span>
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="bg-white"
                      onClick={() => {
                        copyText(
                          agents.length > 0 ? agents[0].commercial_url : '',
                          'API Endpoint link copied!',
                        );
                      }}
                    >
                      Copy link
                    </Button>
                  </Flex>
                </div> */}
                  </div>
                  <div className="space-y-2 pt-3">
                    <p className="font-semibold text-sm">Overview</p>
                    <div className="gap-3 grid xl:grid-cols-2">
                      <AgentModuleCard
                        title="Missions"
                        icon={PiRocketLaunchLight}
                        count={
                          abbreviateNumber(
                            agents.length > 0
                              ? agents[0].agent_total_mission
                              : 0,
                          ) as number
                        }
                      />
                      <AgentModuleCard
                        title="Views"
                        icon={PiEyeLight}
                        count={
                          abbreviateNumber(
                            agents.length > 0 ? agents[0].agent_total_view : 0,
                          ) as number
                        }
                      />
                      <AgentModuleCard
                        title="Shares"
                        icon={PiShareNetwork}
                        count={
                          abbreviateNumber(
                            agents.length > 0 ? agents[0].agent_total_share : 0,
                          ) as number
                        }
                      />
                      <AgentModuleCard
                        title="Likes"
                        icon={AiOutlineLike}
                        count={
                          abbreviateNumber(
                            agents.length > 0 ? agents[0].agent_total_likes : 0,
                          ) as number
                        }
                      />
                    </div>
                  </div>
                </div>
              )
            ) : (
              ''
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentModule;
