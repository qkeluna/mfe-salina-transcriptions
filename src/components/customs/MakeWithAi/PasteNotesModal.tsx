/* eslint-disable no-underscore-dangle */
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import NoteWithAi from '@/assets/icons/NoteWithAi';
// import { useNotes } from '@/dataServices/salina/getNotes';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { cn } from '@/lib/utils';
import NotesDropdownContent from './NotesDropdownContent';

interface Props {
  content: string;
  refetching: boolean;
  isClearingContext?: boolean;
  isContextMenu?: boolean;
  iconColor?: string;
}

const PasteNotesModal = ({
  content,
  refetching,
  isClearingContext,
  isContextMenu,
  iconColor,
}: Props) => {
  // const md = new MarkdownIt();
  // const { setShowVideo } = videoPlayerStore();
  // const {
  //   setShowNotes,
  //   setActiveNoteId,
  //   setIsNotesClicked,
  //   setShowChatroom,
  //   setShowTranscriptWithCC,
  // } = transcribeStore();
  const { botResponse } = useMakeWithAiStore();

  // const { createNote } = useNotes();

  // const { mutateAsync: createNoteMutation, isLoading: isCreatingNewNote } =
  //   useMutation(createNote);

  // const handleCreateNewNote = () => {
  //   setContent('');
  //   const payload = {
  //     title: '',
  //     content: md.render(content) || 'Write Something Here',
  //     tags: [],
  //     article_url: '',
  //     article_publish_date: '',
  //   };
  //   createNoteMutation(payload, {
  //     onSuccess: async (res) => {
  //       // await handleFetchNotes();
  //       setActiveNoteId(res.data._id);
  //       setIsNotesClicked(true);
  //       setShowNotes(true);
  //       setShowVideo(false);
  //       setShowTranscriptWithCC(false);
  //       setShowChatroom(false);

  //       toast({
  //         variant: 'success',
  //         title: toastLang.success,
  //         description: 'New note successfully created!',
  //       });
  //     },
  //     onError: () => {
  //       toast({
  //         variant: 'destructive',
  //         title: toastLang.success,
  //         description: 'Something went wrong',
  //       });
  //     },
  //   });
  // };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          id="note-button-paste"
          className="rounded-full p-0 px-2 hover:bg-hover-main"
          variant="ghost"
          disabled={
            botResponse.isTyping ||
            refetching ||
            // isCreatingNewNote ||
            isClearingContext
          }
          icon={<NoteWithAi className={cn('w-5 h-5', iconColor)} />}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-36 h-8 items-center">
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="rounded-md text-sm font-medium h-full relative">
            Paste to note
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            {/* <DropdownMenuSubContent className="w-52 ml-4 px-0">
              <DropdownMenuGroup className="space-y-3.5 mb-2">
                <DropdownMenuLabel>
                  <Searchbar className="w-full relative font-normal" />
                </DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={() => {
                    handleCreateNewNote();
                  }}
                  className="bg-gray-200 cursor-pointer mx-2 text-xs rounded-md font-medium text-secondary-500"
                >
                  {' '}
                  <Plus color="black" className="w-4 h-4 mr-2" /> New Note
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator className="bg-gray-500" />
              <div className="max-h-[350px] h-full min-h-fit scrollbar rounded-md focus:bg-transparent px-2">
                <AllNotes isPasteToNotes contents={md.render(content)} />
              </div>
            </DropdownMenuSubContent> */}

            <NotesDropdownContent
              content={content}
              contextMenu={isContextMenu}
            />
          </DropdownMenuPortal>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default PasteNotesModal;
