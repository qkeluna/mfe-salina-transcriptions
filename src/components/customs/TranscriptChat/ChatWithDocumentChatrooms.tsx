/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/jsx-no-undef */
/* eslint-disable no-underscore-dangle */
import { Button } from '@/components/ui';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useTheme } from '@/components/ui/theme-provider';
import { toast } from '@/components/ui/use-toast';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { FILES_LIMIT, SortChatroom } from '@/lib/constants';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { PlusIcon } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { FiX } from 'react-icons/fi';
import { useInView } from 'react-intersection-observer';
import { useMutation } from 'react-query';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import SortData from '@/components/customs/DropdownSort/SortData';
import ItemCard from '@/components/customs/TranscriptChat/ItemCard';
import Searchbar from '@/components/customs/Searchbar/Searchbar';
import MyChatsSkeleton from '@/components/customs/Skeletons/MyChatsSkeleton';
import { useChatroomProvider } from '@/components/customs/Wrappers/ChatroomProvider';

type Props = {
  chatDrawer?: boolean;
  fileName?: string;
};

const ChatWithDocumentChatrooms = ({ chatDrawer, fileName }: Props) => {
  const {
    sort,
    setSort,
    chatRoomMemo,
    chatRoomRefetch,
    isLoadingChatroom,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isRefetching,
    getNextPageNumber,
  } = useChatroomProvider();

  const {
    openDeleteDialog,
    setOpenDeleteDialog,
    selectedChatrooms,
    refetch,
    setSelectedChatrooms,
    setIsBulkDelete,
  } = useChatDashboardStore();

  const { setShowDocumentChat, activePdfID } = useMainStore([
    'setShowDocumentChat',
    'activePdfID',
  ]);

  const navigate = useNavigate();

  const { setCurrentFileId } = useFileStore();
  const { setCurrentRoomId } = useChatroomStore();
  const { setVideoLink, setShowChatroom, showChatroom } = transcribeStore([
    'setVideoLink',
    'setShowChatroom',
    'showChatroom',
  ]);
  const { createChatRoom, deleteChatRoom } = bebotChatroomService();
  const {
    mutateAsync: createChatroomMutation,
    isLoading: isCreateChatroomLoading,
  } = useMutation(createChatRoom);
  const {
    mutateAsync: deleteChatroomMutation,
    isLoading: isDeleteChatroomLoading,
  } = useMutation(deleteChatRoom);

  const { theme } = useTheme();

  const deleteButtonRef = useRef<HTMLButtonElement | null>(null);

  const { ref: bottomRef, inView: bottomInView } = useInView({
    threshold: 0,
  });

  const { pathname } = useLocation();

  const [searchParams, setSearchParams] = useSearchParams();

  const fileIdFromParams = searchParams.get('fileId');

  const createChatRoomFn = async ({ file_id }: { file_id?: string }) => {
    const payload = {
      file_id,
    };

    try {
      const response = await createChatroomMutation({
        ...payload,
        platform: 'unified',
      });

      const roomId = response.data;

      setCurrentRoomId(roomId);
      setCurrentFileId(file_id!);

      if (chatDrawer) {
        setSearchParams(
          (prev) => {
            prev.set('rid', `${roomId}`);
            // prev.set('formFieldThickness', `${value}${widthUnitValue}`);
            return prev;
          },
          { replace: true },
        );

        chatRoomRefetch();
      } else {
        navigate(`${pathname}?rid=${roomId}&fileId=${file_id}`, {
          replace: true,
          state: { prevPath: pathname, prevPathName: pathname },
        });
      }

      chatRoomRefetch();

      setVideoLink('');
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteChatRoom = () => {
    const chatRoomIds = selectedChatrooms.join(',');
    deleteChatroomMutation(
      { chat_room_ids: chatRoomIds },
      {
        onSuccess: (response) => {
          if (refetch) {
            refetch();
          }
          chatRoomRefetch();
          setSelectedChatrooms([]);
          setIsBulkDelete(false);
          setOpenDeleteDialog(false);
          toast({
            variant: 'success',
            title: toastLang.success,
            description: response.message || 'Chatroom has been deleted',
          });
        },
        onError: (error: any) => {
          setOpenDeleteDialog(false);
          console.error(error);
        },
      },
    );
  };

  useEffect(() => {
    setTimeout(() => {
      if (deleteButtonRef.current) {
        deleteButtonRef.current.focus();
      }
    }, 0);
  }, [openDeleteDialog]);

  useEffect(() => {
    if (bottomInView && hasNextPage) {
      fetchNextPage();
    }
  }, [bottomInView]);

  console.log('Sort value changed to:', sort);
  useEffect(() => {
    if (sort) {
      chatRoomRefetch();
    }
  }, [sort, chatRoomRefetch]);

  return (
    <div
      className={cn(
        'w-full space-y-[1rem] px-6 py-4 h-[92dvh] overflow-y-auto scrollbar min-w-0 text-text-paragraph',
        showChatroom && 'w-full p-0 pt-2 space-y-[0.8rem]',
      )}
    >
      <div className="flex items-center min-w-0 w-full px-3">
        <div className="flex items-center justify-between gap-2 w-full">
          <p className="font-semibold text-sm">
            Chats with {fileName || activePdfID?.file?.file_name}
          </p>
          <FiX
            className="cursor-pointer"
            size={24}
            onClick={() => {
              setShowDocumentChat(false);
              setShowChatroom(false);

              window.dispatchEvent(new Event('closeChatDrawer'));
            }}
          />
        </div>
      </div>

      <div className="flex items-start justify-between w-full gap-2 px-3">
        <div className="flex justify-between w-full max-[615px]:flex-wrap max-[615px]:gap-3 items-center pb-1">
          <div className="w-full">
            <Searchbar className="max-[615px]:w-full" />
          </div>
          <div className="flex items-center justify-end gap-2">
            <SortData
              selectTriggerClassName="min-w-0 bg-background-main text-text-paragraph border-none shadow-none p-0"
              setSort={setSort}
              sortItems={SortChatroom}
              isInChat
              refetch={chatRoomRefetch}
            />
            <Button
              id="add-chatroom-button-document"
              variant="ghost"
              className="text-xs font-medium p-1 flex items-center gap-1 hover:bg-hover-main hover:text-text-paragraph"
              disabled={isCreateChatroomLoading}
              loading={isCreateChatroomLoading}
              onClick={() => createChatRoomFn({ file_id: fileIdFromParams! })}
              icon={
                <PlusIcon width={24} height={24} className="text-icon-main" />
              }
            />
          </div>
        </div>
      </div>

      {isLoadingChatroom || (isRefetching && !isFetchingNextPage) ? (
        <ResponsiveMasonry
          className="w-full"
          columnsCountBreakPoints={{
            350: 1,
            750: 1,
            1240: 1,
          }}
        >
          <Masonry gutter="1rem" className="">
            {Array.from({
              length: Math.min(chatRoomMemo.length || FILES_LIMIT, FILES_LIMIT),
            }).map((_, idx) => {
              return (
                <div
                  key={`chats-skeleton-key-${Math.random() + idx} `}
                  className="w-full"
                  style={{
                    height: `${Math.floor(Math.random() * 6) + 5}rem`,
                  }}
                >
                  <MyChatsSkeleton />
                </div>
              );
            })}
          </Masonry>
        </ResponsiveMasonry>
      ) : (
        chatRoomMemo.length !== 0 &&
        !isLoadingChatroom && (
          <ResponsiveMasonry
            className="w-full border-t border-stroke-card pt-2"
            columnsCountBreakPoints={{
              350: 1,
              750: 1,
              1240: 1,
            }}
          >
            <Masonry gutter="1rem" className="px-3 py-2">
              {chatRoomMemo.map((item) => {
                return (
                  <div
                    key={`chatroom-key-inside-chat-${item._id}`}
                    onClick={() => {
                      setShowDocumentChat(true);
                    }}
                  >
                    <ItemCard
                      name={item.title!}
                      description={item.description!}
                      date_created={item.date_updated}
                      id={item._id}
                      refetchChatRooms={chatRoomRefetch}
                    />
                  </div>
                );
              })}

              {isFetchingNextPage &&
                Array.from({
                  length: getNextPageNumber,
                }).map((_, idx) => {
                  return (
                    <div
                      key={`chat-skeleton-key-next-page-${Math.random() + idx} `}
                      className="w-full"
                      style={{
                        height: `${Math.floor(Math.random() * 6) + 5}rem`,
                      }}
                    >
                      <MyChatsSkeleton />
                    </div>
                  );
                })}
            </Masonry>
          </ResponsiveMasonry>
        )
      )}

      <AlertDialog open={openDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-text-paragraph">
              Delete Chat
            </AlertDialogTitle>
            <AlertDialogDescription
              className={cn('', theme !== 'light' && 'text-text-paragraph')}
            >
              This action cannot be undone. This will permanently delete this
              conversation from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              id="cancel-alert-button-chathome"
              variant="outline"
              onClick={() => setOpenDeleteDialog(false)}
            >
              Cancel
            </Button>
            <Button
              id="continue-delete-button-chatdocument"
              ref={deleteButtonRef}
              disabled={isDeleteChatroomLoading}
              loading={isDeleteChatroomLoading}
              variant="default"
              onClick={() => {
                if (selectedChatrooms.length) {
                  handleDeleteChatRoom();
                }
              }}
            >
              Continue
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {!isRefetching && <div ref={bottomRef} className="h-5" />}
    </div>
  );
};

export default ChatWithDocumentChatrooms;
