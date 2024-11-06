/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable import/extensions */
/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
import defaultAvatar from '@/assets/defaultAvatar.png';
import { Button } from '@/components/ui';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from '@/components/ui/use-toast';
import { useFolderService } from '@/dataServices/bebot/folder';
import { userAgentService } from '@/dataServices/buboy/userAgent';
import useChatHooks from '@/hooks/useChatHooks';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { Icon } from '@iconify/react';
import { useEffect, useMemo, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { useMutation, useQueryClient } from 'react-query';
import { useParams, useSearchParams } from 'react-router-dom';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import PopularAgentCardSkeleton from '../../Skeletons/PopularAgentCardSkeleton';
import MyAgentCard from '../MyAgents/MyAgentCard';

const ViewFolder = () => {
  const { modalConfig } = useMainStore(['modalConfig']);
  const { getFolders } = useFolderService();
  const { folderIdPath } = useParams();
  const { setFolder, folder } = useFolderStore();
  const { getAgents, deleteAgent } = userAgentService();
  const { handleSelectAgent, handleClickView, handleFetchAgentData } =
    useChatHooks();
  const { setBotName } = useAgentListStore(['setBotName']);
  const { setAgentDetails, setBuboyResponse, chat, setChat } = useChatStore([
    'setAgentDetails',
    'setBuboyResponse',
    'chat',
    'setChat',
  ]);
  const { setSingleFile } = useFileStore();
  // const [searchParams] = useSearchParams();
  // const activeSort: GetFilesPayload['sort'] =
  //   (searchParams.get('sort') as GetFilesPayload['sort']) ||
  //   'date-created-desc';
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();

  const agentNameSort = searchParams.get('query');
  const accessType = searchParams.get('access_type');
  const agentType = searchParams.get('agent_type');
  const sort = searchParams.get('sort');

  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState<string>();

  const { mutateAsync: deleteAgentMutation, isLoading: deleteAgentIsloading } =
    useMutation(deleteAgent);

  const { ref: agentRef, inView: agentInview } = useInView({ threshold: 0 });

  const { data: foldersData, refetch: singleFolderRefetch } = getFolders(
    {
      folder_id: folderIdPath,
      limit: 20,
      folder_type: 'agent',
    },
    !!folderIdPath,
  );

  const {
    data: agents,
    hasNextPage,
    fetchNextPage,
    isRefetching: isRefetchingAgent,
    isLoading,
    refetch: refetchAgent,
  } = getAgents({
    initialPayload: {
      my_agents: true,
      limit: 12,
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
      folder_id: foldersData?.data[0]._id,
    },
    enabled: !!folderIdPath,
  });

  const agentsDataMemo = useMemo(() => {
    if (agents) {
      return agents.pages.flatMap((page) => page.data);
    }
    return [];
  }, [agents]);

  useEffect(() => {
    if (agentInview) {
      if (hasNextPage) {
        fetchNextPage();
      }
    }
  }, [agentInview, hasNextPage]);

  useEffect(() => {
    setFolder({ refetch: singleFolderRefetch });
    setSingleFile({ refetch: refetchAgent });
  }, [refetchAgent]);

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
          queryClient.invalidateQueries(['agents_user_all']);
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
    setFolder({ folderName: foldersData?.data[0].folder_name! });
  }, [modalConfig.modalOpen, foldersData, folder.isOpenModal]);

  if (!agentsDataMemo?.length && !isLoading) {
    return (
      <div className="bg-red-600/0 flex justify-center items-center h-[10rem] text-[1.1rem] ltter">
        Empty Folder
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(400px,1fr))] gap-4 w-auto relative">
        {isLoading || isRefetchingAgent
          ? Array.from({
              length: Math.min(agentsDataMemo.length || 15, 15),
            }).map((_, index) => (
              <PopularAgentCardSkeleton
                key={`skeleton-${Math.random() + index}`}
              />
            ))
          : agentsDataMemo.map((agent: IAgent, index) => {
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
                    folderName: foldersData?.data[0]?.folder_name,
                  });
                }
              };
              return (
                <MyAgentCard
                  // eslint-disable-next-line react/no-array-index-key
                  key={`${agent._id} ${index}`}
                  id={agent._id}
                  title={agent.agent_name}
                  description={agent.agent_description}
                  onClick={onClick}
                  icon={
                    <Avatar className="h-10 w-10 ">
                      <span className="inner-shadow-avatar">
                        <AvatarImage
                          src={agent.avatar ? agent.avatar : defaultAvatar}
                        />
                      </span>
                      <AvatarFallback className="flex items-center justify-center bg-white w-full border border-black/30">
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
            })}
      </div>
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
              id="cancel-button-folder"
              variant="outline"
              onClick={() => setOpenDeleteDialog(false)}
            >
              Cancel
            </Button>
            <Button
              id="continue-button-folder"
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
    </div>
  );
};

export default ViewFolder;
