/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable jsx-a11y/anchor-has-content */
/* eslint-disable no-constant-condition */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from '@/components/ui/use-toast';
import { agentServices } from '@/dataServices/buboy/agentServices';
import useChatHooks from '@/hooks/useChatHooks';
import { copyText } from '@/lib/helpers/copyText';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { abbreviateNumber } from '@/lib/helpers/numberFormat';
import {
  IAddAgentRequestPayload,
  IShareAgentRequestPayload,
} from '@/lib/typings/IAgentShare';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { Avatar, AvatarFallback, AvatarImage } from '@radix-ui/react-avatar';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AiOutlineLike, AiOutlineUser } from 'react-icons/ai';
import { IoIosLink, IoLogoFacebook, IoLogoTwitter } from 'react-icons/io';
import {
  PiEyeLight,
  PiRocketLaunchLight,
  PiShareNetwork,
} from 'react-icons/pi';
// import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';
// import {
//   FacebookShareButton,
//   LinkedinShareButton,
//   TwitterShareButton,
// } from 'react-share';
// import LikeButton from '@/assets/icons/LikeButton';
import defaultAvatar from '@/assets/defaultAvatar.png';
import LikeButton from '@/assets/icons/LikeButton';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { Icon } from '@iconify/react';
import { useMutation } from 'react-query';
import { useTheme } from '@/components/ui/theme-provider';
import { Flex } from '../Wrappers';
import AgentModuleCard from './AgentModuleCard';

interface Props {
  agentId: string;
  avatar: string;
  agentName: string;
  createdBy: string;
  agentType: string;
  agentDesc: string;
  shareId: string;
  userId: string;
  totalMission: number;
  totalViews: number;
  totalShares: number;
  totalLikes: number;
  sharedWith: string;
  isPublic: boolean;
}

const AgentShareModule = ({
  agentId,
  avatar,
  agentName,
  createdBy,
  agentType,
  agentDesc,
  shareId,
  userId,
  totalMission,
  totalViews,
  totalShares,
  totalLikes,
  sharedWith,
  isPublic,
}: Props) => {
  // const navigate = useNavigate();
  // const location = useLocation();
  const { shareAgents, addAgent } = agentServices();
  const [searchParams] = useSearchParams();
  const { handleShareStats } = useChatHooks();
  const { setBotName, isShareLoading } = useAgentListStore([
    'setBotName',
    'isShareLoading',
  ]);

  const [shareLink, setShareLink] = useState('');

  // const shareid = searchParams.get('share_id');
  const hide = searchParams.get('agent');
  // const shared = location.pathname.includes('/messages');

  const { user } = useAuthStore();
  const { theme } = useTheme();

  // const toggleAgentChat = () => {
  //   setIsAgentOpen(!isAgentOpen);
  // };

  const handleShareButtonClick = async (payload: IShareAgentRequestPayload) => {
    try {
      const response = await shareAgents({ share_id: shareId });

      if (response.success) {
        const url = `${window.location.origin}/shared?agent=${payload.agent_type}&agentId=${response.data[0].agent[0]._id}&share_id=${response.data[0].share_id}`;
        copyText(url, 'Agent Link Copied!');
        setShareLink(url);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    setBotName(agentName);
  }, [agentName]);

  // useEffect(() => {
  //   if (shareid) {
  //     const payload: IShareAgentRequestPayload = {
  //       share_id: shareId,
  //     };

  //     handleShareButtonClick(payload);
  //   }
  // }, [shareid]);

  // const shareId = searchParams.get('shareid');

  // const getShareLink = async () => {
  //   try {
  //     const response: any = await shareAgents({ share_id: shareId! });
  //     const url = response.data[0].share_link_url;
  //     const link = `/agents/chat?share=${url}`;
  //     setShareLink(link);
  //   } catch (error) {
  //     toast({
  //       variant: 'destructive',
  //       title: toastLang.error,
  //       description: errorLang.tryAgain,
  //     });
  //   }
  // };

  // useEffect(() => {
  //   if (shareid) {
  //     handleShareButtonClick();
  //   }
  // }, [shareid]);

  const { mutateAsync: addAgentMutation } = useMutation(addAgent);

  const handleAddAgentToList = async (payload: IAddAgentRequestPayload) => {
    try {
      await addAgentMutation(payload);
      toast({
        variant: 'success',
        title: 'Success',
        description: 'Agent added successfully!',
      });
    } catch (error) {
      console.error(error);
    }
  };

  // const [isDisabled, setIsDisabled] = useState<boolean>(false);

  // const disableAddToList = (agent: IAgent) => {
  //   if (agent?.shared_with && agent.shared_with.includes(agent.user_id)) {
  //     setIsDisabled(true);
  //   }
  // };

  return (
    <div
      className={`flex flex-col bg-home-card rounded-md  ${
        agentType === 'chat_bot'
          ? 'h-[calc(100vh-160px)] w-[400px]'
          : 'h-[calc(100vh-50px)] max-w-[280px] pb-2 rounded-none'
      }`}
    >
      <div className="overflow-y-auto overflow-x-hidden scrollbar p-4 text-text-paragraph">
        <Flex variant="start" className="gap-3 pb-2 w-full">
          <div className="flex">
            <Avatar className="pt-1 w-10 h-10">
              <span className="inner-shadow-avatar">
                <AvatarImage
                  src={avatar || defaultAvatar}
                  className="rounded-full"
                />
              </span>
              <AvatarFallback className="flex items-center justify-center bg-white rounded-full w-full border">
                <Icon icon="svg-spinners:3-dots-fade" />
              </AvatarFallback>
            </Avatar>
          </div>

          <div className="grid space-y-1 w-full">
            <p title={agentName} className="font-bold text-lg truncate">
              {agentName}
            </p>
            <p className="flex gap-2 text-sm">
              <AiOutlineUser size={15} />
              <span className="-mt-[1.5px]">
                {ellipseText(createdBy || 'Anonymous', 20)}
              </span>
            </p>
          </div>
        </Flex>
        <div>
          <div className="flex flex-col gap-2">
            <p
              title={agentDesc}
              className="text-xs h-fit break-words line-clamp-5"
            >
              {agentDesc}
            </p>
            <p
              className={cn(
                'text-xs border-2 px-3 py-0.5 w-fit rounded-md',
                agentType === 'chat_bot' || hide === 'chatbot'
                  ? 'text-[#7D29D1] border-[#7D29D1] bg-[#F1E6FC]'
                  : 'text-[#1462EC] border-[#1462EC] bg-[#E6ECFC]',
              )}
            >
              {agentType === 'chat_bot' || hide === 'chatbot'
                ? 'Chat'
                : 'Instruct'}
            </p>
          </div>
        </div>
        {/* embed and add to list button */}
        <Flex variant="centered" className="justify-between py-3">
          <div className="gap-3 flex">
            <Button
              id="add-agent-button-share"
              variant="outline"
              size="sm"
              className={`bg-background-main hover:bg-hover-card text-text-paragraph hover:text-text-paragraph ${
                (user?._id === userId && 'hidden') ||
                (sharedWith.includes(user._id) && 'hidden') ||
                (!user.token && 'hidden')
              }`}
              onClick={() =>
                handleAddAgentToList({
                  agent_id: [agentId],
                  method: 'add',
                })
              }
            >
              <p className="flex items-center gap-2">
                <Plus size={15} />
                Add to list
              </p>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                id="share-dropdown-agentshare"
                className="flex items-center border-stroke-card border  justify-center px-3 py-2 font-medium text-xs duration-300 rounded-md bg-background-main hover:bg-hover-card text-text-paragraph hover:text-text-paragraph"
              >
                <PiShareNetwork size={15} className="mr-2" />
                Share
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className={cn(
                  'text-gray-700 p-1',
                  theme !== 'light' && 'text-text-paragraph',
                )}
              >
                <DropdownMenuItem
                  id="copy-link-item-agentshare"
                  className="text-xs gap-2"
                  onClick={() => {
                    handleShareButtonClick({
                      share_id: shareId,
                      agent_type: agentType,
                    });
                    handleShareStats(agentId);
                  }}
                >
                  <IoIosLink size={15} /> Copy link
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  id="share-on-twitter-item-agentshare"
                  className="text-xs gap-2"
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
                        share_id: shareId,
                        agent_type: agentType,
                      });
                      handleShareStats(agentId);
                    }}
                  >
                    <IoLogoTwitter size={15} /> Share on Twitter
                  </a>
                </DropdownMenuItem>
                <DropdownMenuItem
                  id="share-on-facebook-item-agentshare"
                  className="text-xs gap-2 flex"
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
                        share_id: shareId,
                        agent_type: agentType,
                      });
                      handleShareStats(agentId);
                    }}
                  >
                    <IoLogoFacebook size={15} /> Share on Facebook
                  </a>
                </DropdownMenuItem>
                {/* <DropdownMenuItem
                className="text-xs gap-2"
                onClick={() => {
                  handleShareStats(agentId);
                }}
              >
                <LinkedinShareButton
                  className="flex gap-2"
                  url="https://app-staging.salina.app/"
                >
                  <IoLogoLinkedin size={15} />
                  Share on LinkedIn
                </LinkedinShareButton>
              </DropdownMenuItem> */}
              </DropdownMenuContent>
            </DropdownMenu>
            {/* {user?._id === userId && (
              <Button
                disabled
                size="sm"
                onClick={() =>
                  navigate(
                    `${MAIN_ROUTES.AGENTS.EMBED_CHAT_BOT_CUSTOMIZE}?agentId=${agentId}`,
                  )
                }
              >
                <p className="flex items-center gap-2">
                  <ImEmbed size={15} />
                  Embed
                </p>
              </Button>
            )} */}
          </div>
          <div className="h-full items-center mt-1.5">
            <LikeButton agentId={agentId} userId={userId} />
          </div>
        </Flex>
        {/* sharelink and api endpoint with agent statistics */}
        {/* {agents.length > 0
        ? agents[0].agent_type === 'chat_bot' || hide === 'chatbot'
          ? 'Chat'
          : 'Instruct'
        : ''} */}
        <div className="w-full mt-3">
          <div className="space-y-3">
            {isPublic && (
              <div className="space-y-1">
                <p className="font-semibold text-xs">Share link</p>
                <Flex className="space-x-2 h-full items-center">
                  <p className="bg-background-main border-2 text-xs border-stroke-card truncate h-8 p-2 rounded-md">
                    {`${window.location.origin}/shared?agents=${agentType}`}
                  </p>
                  <Button
                    id="copy-link-button-share"
                    variant="outline"
                    size="sm"
                    className="bg-background-main hover:bg-hover-card text-text-paragraph hover:text-text-paragraph"
                    disabled={isShareLoading}
                    onClick={() => {
                      handleShareButtonClick({
                        share_id: shareId,
                        agent_type: agentType,
                      });
                      handleShareStats(agentId);
                    }}
                  >
                    Copy link
                  </Button>
                </Flex>
              </div>
            )}
          </div>
          <div className="space-y-2 pt-3">
            <p className="font-semibold text-sm">Overview</p>
            <div
              className={`gap-3 grid ${
                agentType === 'instruct_bot'
                  ? 'grid-cols-1'
                  : 'xl:grid-cols-2 grid-cols-1'
              }`}
            >
              <AgentModuleCard
                title="Missions"
                icon={PiRocketLaunchLight}
                count={abbreviateNumber(totalMission) as number}
              />
              <AgentModuleCard
                title="Views"
                icon={PiEyeLight}
                count={abbreviateNumber(totalViews) as number}
              />
              <AgentModuleCard
                title="Shares"
                icon={PiShareNetwork}
                count={abbreviateNumber(totalShares) as number}
              />
              <AgentModuleCard
                title="Likes"
                icon={AiOutlineLike}
                count={abbreviateNumber(totalLikes) as number}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentShareModule;
