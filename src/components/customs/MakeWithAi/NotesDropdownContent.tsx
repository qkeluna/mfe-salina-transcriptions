/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-underscore-dangle */

import {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSubContent,
} from '@/components/ui/dropdown-menu';
import { useNotes } from '@/dataServices/salina/getNotes';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import MarkdownIt from 'markdown-it';
// import { useMutation } from 'react-query';
import Plus from '@/assets/icons/Plus';
import {
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuSubContent,
} from '@/components/ui/context-menu';
import { toast } from '@/components/ui/use-toast';
import { toastLang } from '@/lib/lang/toastLang';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import Searchbar from '../CustomElements/Searchbar';

type Props = {
  content: string;
  contextMenu?: boolean;
  isTranslate?: boolean;
};

const NotesDropdownContent = ({ content, contextMenu, isTranslate }: Props) => {
  const md = new MarkdownIt();
  const { setContent } = useMakeWithAiStore();
  const { createNote } = useNotes();
  //   const { mutateAsync: createNoteMutation, isLoading: isCreatingNewNote } =
  //     useMutation(createNote);
  const {
    setShowNotes,
    setActiveNoteId,
    setIsNotesClicked,
    setShowChatroom,
    setShowTranscriptWithCC,
  } = transcribeStore([
    'setShowNotes',
    'setActiveNoteId',
    'setIsNotesClicked',
    'setShowChatroom',
    'setShowTranscriptWithCC',
  ]);
  const { setShowVideo } = videoPlayerStore(['setShowVideo']);

  const handleCreateNewNote = async () => {
    setContent('');
    const payload = {
      title: '',
      content: md.render(content) || 'Write Something Here',
      tags: [],
      article_url: '',
      article_publish_date: '',
    };

    try {
      const res = await createNote(payload);
      setActiveNoteId(res.data._id);
      setIsNotesClicked(true);
      setShowNotes(true);
      setShowVideo(false);
      setShowTranscriptWithCC(false);
      setShowChatroom(false);

      toast({
        variant: 'success',
        title: toastLang.success,
        description: 'New note successfully created!',
      });
    } catch (error) {
      console.error(error);
    }
    // createNoteMutation(payload, {
    //   onSuccess: async (res) => {
    //     // await handleFetchNotes();
    //     setActiveNoteId(res.data._id);
    //     setIsNotesClicked(true);
    //     setShowNotes(true);
    //     setShowVideo(false);
    //     setShowTranscriptWithCC(false);
    //     setShowChatroom(false);

    //     toast({
    //       variant: 'success',
    //       title: toastLang.success,
    //       description: 'New note successfully created!',
    //     });
    //   },
    //   onError: () => {
    //     toast({
    //       variant: 'destructive',
    //       title: toastLang.success,
    //       description: 'Something went wrong',
    //     });
    //   },
    // });
  };

  if (contextMenu) {
    return (
      <ContextMenuSubContent className="w-52">
        <ContextMenuGroup className="space-y-3.5 mb-2">
          <ContextMenuLabel>
            <Searchbar className="w-full relative font-normal" />
          </ContextMenuLabel>
          <ContextMenuItem
            id="new-note-item-context"
            onClick={() => {
              handleCreateNewNote();
            }}
            className="bg-gray-200 cursor-pointer mx-2 text-xs rounded-md font-medium text-secondary-500"
          >
            <Plus color="black" className="w-4 h-4 mr-2" /> New Note
          </ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <div className="max-h-[350px] h-full min-h-fit scrollbar rounded-md focus:bg-transparent px-2">
          {/* TODO: connect to AllNotes endpoint */}
          {/* <AllNotes
            isContextMenu
            isPasteToNotes
            contents={md.render(content)}
          /> */}
          <div className="bg-lime-500 text-white w-full h-full text-center flex items-center justify-center">
            Connect to AllNotes endpoint
          </div>
        </div>
      </ContextMenuSubContent>
    );
  }

  if (isTranslate) {
    return (
      <div className="w-52 px-0 overflow-hidden">
        <div className="space-y-3.5 mb-2">
          <div>
            <Searchbar className="w-full relative font-normal" />
          </div>
          <div
            id="new-note-item-notes"
            onClick={() => {
              handleCreateNewNote();
            }}
            className="bg-gray-200 hover:bg-gray-400 duration-300 cursor-pointer mx-2 text-xs rounded-md font-medium text-secondary-500"
          >
            {' '}
            <Plus color="black" className="w-4 h-4 mr-2" /> New Note
          </div>
        </div>
        <hr className="bg-gray-500" />
        <div className="max-h-[350px] h-full scrollbar min-h-fit rounded-md focus:bg-transparent pl-1">
          {/* TODO: connect to AllNotes endpoint */}
          {/* <AllNotes
            isPasteToNotes
            contents={md.render(content)}
            isTranslate={isTranslate}
          /> */}
          <div className="bg-lime-500 text-white w-full h-full text-center flex items-center justify-center">
            Connect to AllNotes endpoint
          </div>
        </div>
      </div>
    );
  }

  return (
    <DropdownMenuSubContent className="w-52 ml-4 px-0 overflow-hidden">
      <DropdownMenuGroup className="space-y-3.5 mb-2">
        <DropdownMenuLabel>
          <Searchbar className="w-full relative font-normal" />
        </DropdownMenuLabel>
        <DropdownMenuItem
          id="new-note-item-notes"
          onClick={() => {
            handleCreateNewNote();
          }}
          className="bg-gray-200 hover:bg-gray-400 duration-300 cursor-pointer mx-2 text-xs rounded-md font-medium text-secondary-500"
        >
          {' '}
          <Plus color="black" className="w-4 h-4 mr-2" /> New Note
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator className="bg-gray-500" />
      <div className="max-h-[350px] h-full scrollbar min-h-fit rounded-md focus:bg-transparent pl-1">
        {/* TODO: connect to AllNotes endpoint */}
        {/* <AllNotes isPasteToNotes contents={md.render(content)} /> */}
        <div className="bg-lime-500 text-white w-full h-full text-center flex items-center justify-center">
          Connect to AllNotes endpoint
        </div>
      </div>
    </DropdownMenuSubContent>
  );
};

export default NotesDropdownContent;
