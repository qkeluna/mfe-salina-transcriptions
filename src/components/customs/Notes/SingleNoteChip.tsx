/* eslint-disable react/self-closing-comp */
/* eslint-disable react/no-danger */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { ContextMenuItem } from '@/components/ui/context-menu';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';

const SingleNoteChip = ({
  item,
  contents,
  isContextMenu,
  isTranslate,
  // toggle,
}: {
  item: any;
  contents: any;
  // toggle: any;
  isContextMenu?: boolean;
  isTranslate?: boolean;
}) => {
  const {
    setIsNotesClicked,
    setActiveNoteId,
    setShowNotes,
    setShowChatroom,
    setShowTranscriptWithCC,
    setActiveSidePannel,
  } = transcribeStore([
    'setIsNotesClicked',
    'setActiveNoteId',
    'setShowNotes',
    'setShowChatroom',
    'setShowTranscriptWithCC',
    'setActiveSidePannel',
  ]);
  const { setShowVideo } = videoPlayerStore(['setShowVideo']);
  const { setContent } = useMakeWithAiStore();

  if (!item) {
    return null;
  }

  const title = item?.title?.split('***')[0] || 'Untitled Note'; // Handle empty or missing title
  const content =
    item?.content?.split('***').join("</p><p style='padding-top: 0px'>") || '';

  if (isContextMenu) {
    return (
      <ContextMenuItem
        id="note-chip-item-context"
        className="relative w-full rounded-md p-0 duration-300 hover:cursor-pointer hover:bg-hover-card"
      >
        <div className="" key={item._id}>
          <div
            className="flex px-2 py-1"
            onClick={() => {
              setIsNotesClicked(true);
              setShowNotes(true);
              setActiveSidePannel(['notes']);
              setActiveNoteId(item?._id);
              setContent(contents);
            }}
          >
            <div className="w-full">
              <p
                className="line-clamp-1 break-words text-start text-xs font-semibold"
                title={title}
                dangerouslySetInnerHTML={{
                  __html: title,
                }}
              />
              <span
                className="line-clamp-1 w-full overflow-hidden break-all text-left text-xxs text-placeholder-dark"
                dangerouslySetInnerHTML={{
                  __html: content,
                }}
              ></span>
            </div>
          </div>
        </div>
      </ContextMenuItem>
    );
  }

  if (isTranslate) {
    return (
      <div
        id="note-chip-item-context"
        className="relative w-full rounded-md p-0 duration-300 hover:cursor-pointer hover:bg-hover-card"
      >
        <div className="" key={item._id}>
          <div
            className="flex px-2 py-1"
            onClick={() => {
              setIsNotesClicked(true);
              setActiveNoteId(item?._id);
              setShowNotes(true);
              setShowChatroom(false);
              setShowTranscriptWithCC(false);
              setShowVideo(false);
              setContent(contents);
            }}
          >
            <div className="w-full">
              <p
                className="line-clamp-1 break-words text-start text-xs font-semibold"
                title={title}
                dangerouslySetInnerHTML={{
                  __html: title,
                }}
              />
              <span
                className="line-clamp-1 overflow-y-hidden break-words text-left text-xxs text-placeholder-dark"
                dangerouslySetInnerHTML={{
                  __html: content,
                }}
              ></span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <DropdownMenuItem
      id="note-chip-item"
      className="relative w-full overflow-hidden rounded-md p-0 duration-300 hover:cursor-pointer hover:bg-hover-card"
    >
      <div key={item._id}>
        <div
          className="flex px-2 py-1"
          onClick={() => {
            setIsNotesClicked(true);
            setActiveNoteId(item?._id);
            setShowNotes(true);
            setShowChatroom(false);
            setShowTranscriptWithCC(false);
            setShowVideo(false);
            setContent(contents);
          }}
        >
          <div className="w-full">
            <p
              className="line-clamp-1 break-words text-start text-xs font-semibold"
              title={title}
              dangerouslySetInnerHTML={{
                __html: title,
              }}
            />
            <span
              className="line-clamp-1 overflow-y-hidden break-words text-left text-xxs text-placeholder-dark"
              dangerouslySetInnerHTML={{
                __html: content,
              }}
            ></span>
          </div>
        </div>
      </div>
    </DropdownMenuItem>
  );
};

export default SingleNoteChip;
