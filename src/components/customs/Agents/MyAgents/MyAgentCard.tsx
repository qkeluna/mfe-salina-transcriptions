/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { DeleteOutlined } from '@/assets/icons';
import Move from '@/assets/icons/Move';
import PencilOutlined from '@/assets/icons/PencilOutlined';
import ShareUpwards from '@/assets/icons/ShareUpwards';
import { Button } from '@/components/ui';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { HoverCard } from '@/components/ui/hover-card';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { HoverCardContent, HoverCardTrigger } from '@radix-ui/react-hover-card';
import { MdOutlineRemoveCircleOutline } from 'react-icons/md';
import { useParams } from 'react-router-dom';
import MoveToFolderModal from '../../MyFiles/MoveToFolderModal';
import Heading from '../../Typography/Heading';
import SubHeading from '../../Typography/SubHeading';
import { Flex } from '../../Wrappers';

interface Props {
  title: string;
  description: string;
  icon: React.ReactNode;
  clone: number;
  type: 'chat_bot' | 'instruct_bot';
  isPublic: boolean;
  setOpenDeleteDialog: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedAgentId: React.Dispatch<React.SetStateAction<string | undefined>>;
  id: string;
  userId: string;
  isDefault: boolean;
  isClonable: boolean;
  chatThreadId: string;
  onClick?: () => void;
  refetching?: boolean;
  refetch?: () => void;
}

const MyAgentCard = ({
  title,
  description,
  icon,
  clone,
  type,
  isPublic,
  setOpenDeleteDialog,
  setSelectedAgentId,
  id,
  userId,
  isDefault,
  isClonable,
  chatThreadId,
  onClick,
  refetching,
  refetch,
}: Props) => {
  const { user } = useAuthStore();
  const { folderIdPath } = useParams();
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { setAgentId, setBotName } = useAgentListStore([
    'setAgentId',
    'setBotName',
  ]);
  const { resetFolder, setFolder } = useFolderStore();
  return (
    <Card className="flex flex-col h-[180px] rounded-md bg-card-main hover:bg-hover-card hover:shadow-xl duration-500 border border-stroke-card text-text-paragraph">
      <CardHeader className="p-0">
        <CardTitle
          data-testid="my-agent-card"
          onClick={onClick}
          className="flex cursor-pointer justify-between"
        >
          <Flex variant="betweenCentered" className="p-4">
            <div className="inner-shadow-avatar rounded-full">
              <p className=" w-10 h-10">{icon}</p>
            </div>

            <div className="flex items-center gap-1">
              <Badge
                variant="default"
                className={`${
                  type === 'chat_bot'
                    ? 'bg-[#F1E6FC] text-[#7D29D1] border-[#7D29D1] border-2 hover:bg-black'
                    : 'bg-[#E6ECFC] text-[#1462EC] border-[#1462EC] border-2 hover:bg-[#C4D3F8]'
                }text-xs font-medium`}
              >
                {type === 'chat_bot' ? 'Chat' : 'Instruct'}
              </Badge>
              <Badge
                variant="default"
                className="text-xs font-medium bg-gray-500 rounded-md text-black hover:bg-slate-300"
              >
                {isPublic ? 'Public' : 'Private'}
              </Badge>
            </div>
          </Flex>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-0 h-60 flex flex-col justify-between gap-3">
        <div onClick={onClick} className="cursor-pointer flex flex-col gap-1">
          <Heading
            className="font-semibold max-w-[300px] truncate text-xl"
            level={6}
          >
            {ellipseText(title, 25)}
          </Heading>
          <HoverCard>
            <HoverCardTrigger asChild>
              <span>
                <SubHeading className="line-clamp-2 break-words" level={6}>
                  {description}
                </SubHeading>
              </span>
            </HoverCardTrigger>
            <HoverCardContent
              align="start"
              className="z-50 bg-background-main max-w-80 py-1 px-2 rounded-md text-xs leading-5 shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2data-[state=closed]:zoom-out-95 data"
            >
              {description}
            </HoverCardContent>
          </HoverCard>
        </div>
      </CardContent>
      <CardFooter className=" flex items-center justify-between py-2 px-4  rounded-b-lg">
        <div className="flex items-center gap-3">
          <Button
            id="edit-button-agent-card"
            variant="ghost"
            className="h-fit w-full p-1"
            disabled={
              isDefault || (!isClonable && user._id !== userId) || refetching
            }
            onClick={() => {
              if (type === 'chat_bot') {
                window.location.href = `${MAIN_ROUTES.AGENTS.VIEW_CHAT_BOT}?agent=${id}&thread=${chatThreadId}`;
              } else {
                window.location.href = `${MAIN_ROUTES.AGENTS.VIEW_INSTRUCT_BOT}?agent=${id}&thread=${chatThreadId}`;
              }
            }}
          >
            <span className="flex items-center justify-center gap-1 text-xs">
              <PencilOutlined className="w-4 h-4" />
              <p>Edit</p>
            </span>
          </Button>
          <Button
            id="remove-button-agent-card"
            variant="ghost"
            className={`h-fit w-fit p-1 ${!folderIdPath && 'hidden'}`}
            disabled={isDefault || refetching}
            onClick={(e) => {
              e.stopPropagation();
              resetFolder();
              setAgentId(id);
              setBotName(title);
              setFolder({ isOpenModal: true, method: 'remove' });
            }}
          >
            <span className="flex items-center justify-center gap-1 text-xs">
              <MdOutlineRemoveCircleOutline size={18} />
              <p>Remove</p>
            </span>
          </Button>
          <Button
            id="delete-button-agent-card"
            variant="ghost"
            className="h-fit w-fit p-1"
            onClick={() => {
              setOpenDeleteDialog(true);
              setSelectedAgentId(id);
            }}
            disabled={
              isDefault || refetching || (!isClonable && user._id !== userId)
            }
          >
            <span className="flex items-center justify-center gap-1 text-xs">
              <DeleteOutlined className="w-4 h-4" />
              <p>Delete</p>
            </span>
          </Button>
          <Button
            id="move-button-agent-card"
            variant="ghost"
            className="h-fit w-fit p-1"
            disabled={isDefault || refetching}
            onClick={(e) => {
              e.stopPropagation();
              setAgentId(id);
              setModalConfig({
                modalOpen: true,
                modalChildren: (
                  <MoveToFolderModal
                    folderIdPath={folderIdPath}
                    folderType="agent"
                    refetch={refetch}
                  />
                ),
                modalClass: 'w-[40rem] pt-4 px-6 pb-8',
              });
            }}
          >
            <span className="flex items-center justify-center gap-1 text-xs">
              <Move className="w-4 h-4" />
              <p>Move</p>
            </span>
          </Button>
        </div>
        <div
          className={cn(
            'flex items-center text-xs gap-2 font-medium',
            'hidden',
          )}
        >
          <ShareUpwards className="w-4 h-4" />
          <p>{clone || 0}</p>
        </div>
      </CardFooter>
    </Card>
  );
};

export default MyAgentCard;
