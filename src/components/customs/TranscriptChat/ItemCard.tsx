/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { markDownElements } from '@/hooks/useMarkDown';
import { cn, getRelativeDate } from '@/lib/utils';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { MoreVertical } from 'lucide-react'; // Bookmark
import ReactMarkdown from 'react-markdown';
import {
  useLocation,
  useOutletContext,
  useSearchParams,
} from 'react-router-dom';
import remarkGfm from 'remark-gfm';
import CardHoverWrapper from '../Wrappers/CardHoverWrapper';
import TooltipWrapper from '../Wrappers/TooltipWrapper';
import EditCard from './EditCard';
import MoveToCollectionModal from './MoveToCollectionModal';

interface OutletContext {
  refetchFolder: () => void;
}

type Props = {
  name:
    | string
    | {
        conversation_name: string;
        chatroom_image_url: string;
        main_keywords: Array<string>;
      };
  description: string;
  date_created: string;
  id: string;
  fromModal?: boolean;
  isInsideFolder?: boolean;
  refetchChatRooms?: () => void;
};

const ItemCard = ({
  name,
  description,
  date_created,
  id,
  fromModal,
  isInsideFolder,
  refetchChatRooms,
}: Props) => {
  const {
    // setMoveModalOpen,
    setSelectedChatId,
    selectedChatId,
    isBulkDelete,
    selectedChatrooms,
    setSelectedChatrooms,
    setOpenDeleteDialog,
  } = useChatDashboardStore();
  const { setShowAgentSidebar, setModalConfig } = useMainStore([
    'setShowAgentSidebar',
    'setModalConfig',
  ]);
  const { setSelectedAgent } = useChatroomStore();
  const [, setSearchParams] = useSearchParams();
  const { pathname, state } = useLocation();
  const isInChat = pathname.includes('document/chat');
  const isInChatWithDocumentRoute = pathname.includes('/document');
  const isInTranscriptions = pathname.includes('transcriptions');

  const context = isInChat ? null : useOutletContext<OutletContext>();
  const refetchFolder = context ? context.refetchFolder : undefined;

  // const createdDate = DateTime.fromFormat(
  //   date_created,
  //   'yyyy-MM-dd HH:mm:ss',
  // ).plus({ hour: 8 });
  const relativeCreatedDate = getRelativeDate(date_created);

  const isSelectedForBulkDelete = selectedChatrooms.includes(id);

  const handleNavigate = () => {
    if (!isBulkDelete) {
      if (isInChatWithDocumentRoute || isInTranscriptions) {
        setSearchParams(
          (prev) => {
            prev.set('rid', id);
            return prev;
          },
          {
            replace: true,
            state: { ...state },
          },
        );

        return;
      }

      // window.location.href = `${MAIN_ROUTES.CHAT}?rid=${id}`;
      window.location.href = `http://localhost:5002/chats/chat?rid=${id}`;
      setShowAgentSidebar(false);
      setSelectedAgent(undefined);
    } else if (isSelectedForBulkDelete && isBulkDelete) {
      const filteredArray = selectedChatrooms.filter((item) => item !== id);
      setSelectedChatrooms(filteredArray);
    } else if (!isSelectedForBulkDelete && isBulkDelete) {
      setSelectedChatrooms([...selectedChatrooms, id]);
    }
  };

  const fromModalSelection = () => {
    if (!selectedChatId.includes(id) && selectedChatId.length === 0) {
      setSelectedChatId([id]);
    } else if (!selectedChatId.includes(id) && selectedChatId.length > 0) {
      setSelectedChatId([...selectedChatId, id]);
    } else {
      const filteredArray = selectedChatId.filter((item) => item !== id);
      setSelectedChatId(filteredArray);
    }
  };

  return (
    <CardHoverWrapper
      className={cn(
        'group relative cursor-pointer rounded-md bg-card-main p-4 text-text-paragraph shadow-sm outline-transparent hover:bg-input-and-foreground-main hover:outline hover:outline-1 hover:outline-stroke-card',
        isSelectedForBulkDelete &&
          'bg-input-and-foreground-main shadow-lg outline outline-1 outline-stroke-card',
      )}
      onClick={() => {
        if (fromModal) {
          fromModalSelection();
          return;
        }
        handleNavigate();
      }}
      // onClick={() => {
      //   if (isSelectedForBulkDelete && isBulkDelete) {
      //     const filteredArray = selectedChatrooms.filter((item) => item !== id);
      //     setSelectedChatrooms(filteredArray);
      //   } else if (!isSelectedForBulkDelete && isBulkDelete) {
      //     setSelectedChatrooms([...selectedChatrooms, id]);
      //   }
      // }}
    >
      <div className="space-y-1">
        <div className="mb-2">
          <div
            className=""
            // onClick={() => {
            //   if (fromModal) {
            //     fromModalSelection();
            //     return;
            //   }
            //   handleNavigate();
            // }}
          >
            <div className="flex items-center justify-between gap-4">
              <p className="w-full truncate bg-red-500/0 text-[1.1rem] font-semibold">
                {typeof name === 'string' ? name : name.conversation_name}
              </p>
            </div>
            {description && (
              <ReactMarkdown
                className="line-clamp-4 text-text-paragraph"
                children={description}
                remarkPlugins={[remarkGfm]}
                components={markDownElements({
                  customP: 'text-[.75rem]',
                  customA:
                    'mb-6 text-[.9rem] leading-[1.5rem] underline break-words',
                })}
              />
            )}
          </div>
        </div>

        <div className="flex w-full items-center justify-between">
          <span className="flex items-center justify-center gap-1 text-xxs">
            <Icon.ClockOutlined
              width={12}
              height={12}
              className="text-text-paragraph"
            />
            {relativeCreatedDate}
          </span>

          <div className="flex items-center justify-end">
            {!fromModal && (
              <DropdownMenu>
                <TooltipWrapper content="More Options">
                  <DropdownMenuTrigger
                    asChild
                    className="cursor-pointer"
                    id="more-options-button-item-card"
                  >
                    <MoreVertical className="h-4 rotate-90 cursor-pointer font-normal" />
                  </DropdownMenuTrigger>
                </TooltipWrapper>

                <DropdownMenuContent
                  className="w-auto rounded-md bg-background-main p-1 shadow-sm"
                  align="start"
                >
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      id="edit-button-item-card"
                      key="edit-item-card"
                      textValue="Edit"
                      className="flex cursor-pointer items-center gap-1"
                      onClick={(e) => {
                        e.stopPropagation();

                        setModalConfig({
                          modalOpen: true,
                          modalChildren: (
                            <EditCard
                              cardId={id}
                              cardName={name}
                              // refetch={refetch}
                            />
                          ),
                          modalClass: 'w-[min(90%,30rem)] p-0 overflow',
                        });
                      }}
                    >
                      Edit
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      id="delete-button-item-card"
                      key="delete-item-card"
                      textValue="delete"
                      className="flex cursor-pointer items-center gap-1"
                      onClick={(e) => {
                        e.stopPropagation();

                        if (!isBulkDelete && !isSelectedForBulkDelete) {
                          setSelectedChatrooms([id]);
                          setOpenDeleteDialog(true);
                        }

                        setOpenDeleteDialog(true);
                      }}
                    >
                      Delete
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      id="add-to-bookmark-button-item-card"
                      key="add-to-bookmark-collection"
                      textValue="add to collection"
                      className="flex cursor-pointer items-center gap-1"
                      onClick={(e) => {
                        e.stopPropagation();

                        setSelectedChatId([id]);
                        // setMoveModalOpen(true);

                        setModalConfig({
                          modalOpen: true,
                          modalChildren: (
                            <MoveToCollectionModal
                              isInsideFolder={isInsideFolder}
                              refetchSideFolders={refetchFolder}
                              refetchChatroom={refetchChatRooms}
                            />
                          ),
                          modalClass:
                            'w-[min(90%,40rem)] pt-4 px-6 pb-8 overflow',
                          // onClose: () => {
                          //   // walkthroughDone();
                          //   console.log('done');
                          // },
                        });
                      }}
                    >
                      Add to collection
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </div>

      <div className="absolute left-0 top-0 aspect-square w-[2rem] -translate-x-1/2 -translate-y-1/2 rotate-45 bg-primary-500 opacity-0 transition-all group-hover:opacity-[1]" />
    </CardHoverWrapper>
  );
};

export default ItemCard;
