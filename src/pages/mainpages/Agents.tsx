/* eslint-disable react/no-array-index-key */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import { Button } from '@/components/ui';

import SortData from '@/components/customs/Agents/DropdownSort/SortData';
import MyAgentCard from '@/components/customs/Agents/MyAgents/MyAgentCard';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { userAgentService } from '@/dataServices/buboy/userAgent';
// import { getInitials } from '@/lib/helpers/getInitials';
import { ArrowDownHalfTriangle, Astronaut } from '@/assets/icons';
import { myAgentsLang } from '@/lib/lang/agentLang';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import '@/styles/scrollbar.css';
import { useAuthStore } from '@/zustand/stores/authStore';
import { Icon } from '@iconify/react';
import { useEffect, useMemo, useState } from 'react';
import { FiCompass } from 'react-icons/fi';
// import { Img } from 'react-image';
import CreateAgentModalContent from '@/components/customs/Agents/MyAgents/CreateAgentModalContent';
import CreateUpdateFolder from '@/components/customs/MyFiles/CreateUpdateFolder';
import useChatHooks from '@/hooks/useChatHooks';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { modalConfigInitial, useMainStore } from '@/zustand/stores/mainStore';
import { useInView } from 'react-intersection-observer';
import { useMutation } from 'react-query';
import {
  Outlet,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
// import AgentCardSkeleton from '@/components/customs/Skeletons/AgentCardSkeleton';
import AllFolders from '@/components/customs/Agents/MyAgentsFolder/AllFolders';
import DeleteModal from '@/components/customs/MyFiles/DeleteModal';
import PopularAgentCardSkeleton from '@/components/customs/Skeletons/PopularAgentCardSkeleton';

import defaultAvatar from '@/assets/defaultAvatar.png';
import Folder2 from '@/assets/icons/Folder2';
import DropdownSort from '@/components/customs/Agents/DropdownSort/DropdownSort';
import FolderMenus from '@/components/customs/MyFiles/FolderMenus';
import Searchbar from '@/components/customs/MyFiles/Searchbar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumbs';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { SortAgents } from '@/lib/constants';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { cn } from '@/lib/utils';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { SlashIcon } from '@radix-ui/react-icons';
import { IAgent } from '@/lib/typings/IAgentHomepage';

const Agents = () => {
  // const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();
  const { getAgents, deleteAgent } = userAgentService();
  const { user } = useAuthStore();
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { handleSelectAgent, handleClickView, handleFetchAgentData } =
    useChatHooks();
  const navigate = useNavigate();
  const { setAgentDetails, setBuboyResponse, setChat, chat } = useChatStore([
    'setAgentDetails',
    'setBuboyResponse',
    'setChat',
    'chat',
  ]);
  const { setBotName } = useAgentListStore(['setBotName']);
  const { folder } = useFolderStore();
  const { folderIdPath } = useParams();
  const { setSingleFile } = useFileStore();

  const agentNameSort = searchParams.get('query');
  const accessType = searchParams.get('access_type');
  const agentType = searchParams.get('agent_type');
  const sort = searchParams.get('sort');

  const { ref: agentRef, inView: agentInview } = useInView({ threshold: 0 });

  const [selectedAgentId, setSelectedAgentId] = useState<string>();
  const [, setSort] = useState('date-added-desc');
  // const [searchAgent, setSearchAgent] = useState<string>();
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

  const { mutateAsync: deleteAgentMutation, isLoading: deleteAgentIsloading } =
    useMutation(deleteAgent);

  const {
    data: agents,
    hasNextPage,
    fetchNextPage,
    isRefetching: isRefetchingAgent,
    isLoading,
    refetch: refetchAgent,
  } = getAgents({
    initialPayload: {
      page: 1,
      my_agents: true,
      limit: 15,
      sort: sort || 'date-added-desc',
      user_id: user?._id,
      is_public:
        accessType === null || accessType === 'all'
          ? undefined
          : accessType === 'public',
      agent_name: agentNameSort!,
      agent_type:
        agentType === null || agentType === 'all'
          ? undefined
          : (agentType as 'chat_bot' | 'instruct_bot'),
    },
  });

  const agentsDataMemo = useMemo(() => {
    if (agents) {
      return agents.pages.flatMap((page) => page.data);
    }
    return [];
  }, [agents]);

  const handleDeleteAgent = (id: string) => {
    deleteAgentMutation(
      { _id: id },
      {
        onSuccess: () => {
          toast({
            variant: 'success',
            title: toastLang.success,
            description: toastLang.description('Agent successfully deleted!'),
          });
          setOpenDeleteDialog(false);
          setSelectedAgentId(undefined);
          refetchAgent();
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
    if (agentInview) {
      if (hasNextPage) {
        fetchNextPage();
      }
    }
  }, [agentInview, hasNextPage]);

  useEffect(() => {
    setSingleFile({ refetch: refetchAgent });
  }, [refetchAgent]);

  // if (!agentsDataMemo?.length && !isLoading) {
  //   return (
  //     <div className="bg-red-600/0 flex justify-center items-center h-[80%] text-[1.1rem] ltter">
  //       No agents available
  //     </div>
  //   );
  // }

  return (
    <div className="grid grid-cols-1 justify-start w-full px-6 py-[18px] -mt-0.5 gap-4 text-text-paragraph">
      <div className="flex items-center justify-between bg-red-500/0 w-full max-[655px]:flex-wrap max-[655px]:gap-3">
        <div className="flex items-center h-[2.5rem] w-full">
          <Breadcrumb className="min-w-0">
            <BreadcrumbList
              className={cn(
                'flex items-center',
                folderIdPath && 'gap-4 flex-nowrap',
              )}
            >
              <BreadcrumbItem>
                <BreadcrumbLink
                  className={cn(
                    'text-2xl font-semibold text-text-paragraph text-nowrap',
                    folderIdPath &&
                      'cursor-pointer text-xl text-textPrimary-500 hover:underline',
                  )}
                  onClick={() => {
                    if (folderIdPath) {
                      refetchAgent();
                      navigate(MAIN_ROUTES.AGENTS.MY_AGENTS);
                    }
                  }}
                >
                  {myAgentsLang.heading}
                </BreadcrumbLink>
              </BreadcrumbItem>

              <BreadcrumbSeparator>
                {folderIdPath && folder.folderName ? (
                  <SlashIcon className="text-textPrimary-500" />
                ) : (
                  ''
                )}
              </BreadcrumbSeparator>
              <BreadcrumbItem className="min-w-0">
                <HoverCard>
                  <HoverCardTrigger asChild>
                    <div>
                      <BreadcrumbLink className="w-full text-xl font-semibold truncate cursor-default hover:underline bg-red-500/0 ">
                        {ellipseText(folderIdPath ? folder.folderName : '', 15)}
                      </BreadcrumbLink>
                    </div>
                  </HoverCardTrigger>
                  <HoverCardContent
                    className="text-xs font-normal break-words w-fit max-w-96"
                    align="start"
                  >
                    {folderIdPath ? folder.folderName : ''}
                  </HoverCardContent>
                </HoverCard>
                <BreadcrumbLink>
                  {folderIdPath && folder.folderName && (
                    <div className="hover:bg-gray-200 rounded-full px-0.5 flex items-center">
                      <DropdownSort
                        icon={
                          <ArrowDownHalfTriangle className="w-5 text-textPrimary-500" />
                        }
                        sortChildren={
                          <FolderMenus
                            folderName={folder.folderName}
                            folderId={folderIdPath!}
                            insideFolder
                            folderType="agent"
                          />
                        }
                        buttonClassName="border-none shadow-none focus-visible:ring-slate-950/0 bg-transparent p-0 pt-1 m-0 h-full hover:bg-transparent"
                      />
                    </div>
                  )}
                </BreadcrumbLink>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          {!folderIdPath && (
            <Button
              id="explore-agents-button-main"
              variant="outline"
              size="sm"
              className="px-3 text-sm font-medium py-1.5 bg-background-main hover:bg-hover-main text-text-paragraph hover:text-text-paragraph border-stroke-main"
              onClick={() => {
                navigate(`${MAIN_ROUTES.AGENTS.DEFAULT}?sort=top_all_time`);
              }}
            >
              <span className="flex items-center justify-center w-full h-full gap-2 ">
                <FiCompass size={20} /> Explore Agents
              </span>
            </Button>
          )}
        </div>
        {!folderIdPath && (
          <div className="flex gap-3 items-center min-[918px]:h-full">
            <Button
              id="create-folder-button-main"
              variant="outline"
              className="px-3 text-sm font-medium py-1.5 bg-background-main hover:bg-hover-main text-text-paragraph hover:text-text-paragraph border-stroke-main"
              icon={<Folder2 className="w-4 h-4" />}
              size="sm"
              onClick={() =>
                setModalConfig({
                  modalOpen: true,
                  modalChildren: <CreateUpdateFolder folderType="agent" />,
                  modalClass: 'w-[40rem] pt-4 px-6 pb-8',
                })
              }
            >
              Create Folder
            </Button>
            <Button
              variant="default"
              size="sm"
              className="px-3 text-sm font-medium py-1.5"
              icon={<Astronaut className="white-icon" />}
              onClick={() =>
                setModalConfig({
                  modalOpen: true,
                  modalChildren: <CreateAgentModalContent />,
                  modalClass: modalConfigInitial.modalClass,
                })
              }
            >
              Create Agent
            </Button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between w-full h-full bg-red-500/0">
        <div className="flex justify-left gap-2 w-full max-[918px]:flex-wrap max-[918px]:gap-3">
          <div className="max-[645px]:w-full">
            <Searchbar className="max-[645px]:w-full" />
          </div>

          <Select
            onValueChange={(value) => {
              setSearchParams(
                (prev) => {
                  prev.set('access_type', value);
                  return prev;
                },
                { replace: true },
              );
              // setIsPublic(
              //   value === 'all'
              //     ? undefined
              //     : value === 'public'
              //       ? true
              //       : value === 'private'
              //         ? false
              //         : undefined,
              // );
            }}
            disabled={isLoading}
          >
            <Select
              onValueChange={(value) => {
                setSearchParams(
                  (prev) => {
                    prev.set('agent_type', value);
                    return prev;
                  },
                  { replace: true },
                );
                // setAgentType(value === 'all' ? undefined : value);
              }}
              disabled={isLoading}
            >
              <SelectTrigger className="m-0 w-[min(140px,100%)] focus:ring-0 focus:outline-0 duration-300 bg-background-main hover:bg-hover-main text-text-paragraph hover:text-text-paragraph border-stroke-main">
                <SelectValue placeholder="Agent Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="instruct_bot">Instruct</SelectItem>
                <SelectItem value="chat_bot">Chat</SelectItem>
              </SelectContent>
            </Select>
            <SelectTrigger className=" m-0 w-[min(140px,100%)] focus:ring-0 focus:outline-0 duration-300 bg-background-main hover:bg-hover-main text-text-paragraph hover:text-text-paragraph border-stroke-main">
              <SelectValue placeholder="Access Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="public">Public</SelectItem>
              <SelectItem value="private">Private</SelectItem>
            </SelectContent>
          </Select>
          <SortData
            selectTriggerClassName="bg-background-main hover:bg-hover-main text-text-paragraph hover:text-text-paragraph border-stroke-main"
            setSort={setSort}
            sortItems={SortAgents}
            isNotAvailable={agentsDataMemo.length === 0}
          />
        </div>
        <div
          className={`flex h-full items-center justify-end w-1/4 ${folderIdPath && 'hidden'}`}
        >
          {!isLoading && (
            <p className="text-sm font-medium">
              {agents?.pages[0].meta.pagination.total} Agents
            </p>
          )}
        </div>
      </div>
      <div>
        <Outlet />
      </div>
      {!folderIdPath && (
        <>
          <div className="mb-5">
            <AllFolders />
          </div>

          <div className="grid grid-cols-[repeat(auto-fill,minmax(400px,1fr))] gap-4 w-auto relative -mt-6">
            {isLoading ? (
              Array.from({
                length: Math.min(agentsDataMemo.length || 15, 15),
              }).map((_, index) => (
                <PopularAgentCardSkeleton
                  key={`skeleton-${Math.random() + index}`}
                />
              ))
            ) : agentsDataMemo.length === 0 ? (
              <p className="flex items-center justify-center w-screen -ml-10 overflow-hidden">
                No Agents Available
              </p>
            ) : (
              agentsDataMemo.map((agent: IAgent, index) => {
                const onClick = () => {
                  setBotName('');
                  setAgentDetails(undefined);
                  handleClickView(agent._id);

                  setBuboyResponse('');
                  setChat({ ...chat, instruchPanelActive: 'result' });
                  if (agent?.chat_thread_id === null) {
                    handleFetchAgentData({
                      agent,
                    });
                  } else {
                    handleSelectAgent({
                      agent,
                      chat_thread_id: agent?.chat_thread_id,
                    });
                  }
                };
                return (
                  <MyAgentCard
                    key={`${agent._id} ${index}`}
                    id={agent._id}
                    title={agent.agent_name}
                    description={agent.agent_description}
                    onClick={onClick}
                    icon={
                      <Avatar className="w-10 h-10 ">
                        <span className="inner-shadow-avatar">
                          <AvatarImage
                            src={agent.avatar ? agent.avatar : defaultAvatar}
                          />
                        </span>
                        <AvatarFallback className="flex items-center justify-center w-full bg-white border border-black/30">
                          <Icon icon="svg-spinners:3-dots-fade" />
                        </AvatarFallback>
                      </Avatar>
                    }
                    clone={agent.agent_total_clone_count}
                    isPublic={agent.is_public as boolean}
                    type={agent.agent_type}
                    setOpenDeleteDialog={setOpenDeleteDialog}
                    setSelectedAgentId={setSelectedAgentId}
                    isDefault={agent.default_agent}
                    chatThreadId={agent.chat_thread_id}
                    isClonable={agent.is_clonable}
                    refetching={isRefetchingAgent}
                    userId={agent.user_id}
                    refetch={refetchAgent}
                  />
                );
              })
            )}
          </div>
        </>
      )}

      <DeleteModal />
      <div ref={agentRef} />

      <AlertDialog open={openDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Agent</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              agent from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              id="cancel-button-agents-main"
              variant="outline"
              disabled={deleteAgentIsloading}
              onClick={() => setOpenDeleteDialog(false)}
            >
              Cancel
            </Button>
            <Button
              id="continue-button-agents-main"
              variant="default"
              onClick={() => {
                if (selectedAgentId) {
                  handleDeleteAgent(selectedAgentId);
                }
              }}
              loading={deleteAgentIsloading}
              disabled={deleteAgentIsloading}
            >
              Continue
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* {openModal && (
        <Modal
          open={openModal}
          className="p-6 w-fit overflow h-fit"
          onClose={() => setOpenModal(false)}
          children={<BotModal />}
        />
      )} */}
    </div>
  );
};

export default Agents;
