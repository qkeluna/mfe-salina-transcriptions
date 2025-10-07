/**
 * SingleNoteCard component displays a single note with options to edit, delete, or move it.
 * It handles navigation and state updates based on user interactions.
 *
 * @component
 * @param {Object} props - Component properties.
 * @param {any} props.item - The note item to be displayed.
 * @param {Function} props.toggle - Function to toggle the note's active state.
 * @param {Function} props.refetch - Function to refetch notes after an action.
 * @returns {JSX.Element} The rendered component.
 */
/* eslint-disable react/button-has-type */
/* eslint-disable react/self-closing-comp */
/* eslint-disable react/no-danger */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { useNotes } from '@/dataServices/salina/getNotes';
import { toastLang } from '@/lib/lang/toastLang';
import { cn, getImageUrl } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { format } from 'date-fns';
import { slideUp } from '@/lib/animations';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import { useMutation } from 'react-query';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import MoveToFolderModal from '../MyFiles/MoveToFolderModal';
import CardHoverWrapper from '../Wrappers/CardHoverWrapper';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

/* eslint-disable jsx-a11y/click-events-have-key-events */
const SingleNoteCard = ({ item, toggle, refetch }: any) => {
  const { setIsNotesClicked, setActiveNoteId } = transcribeStore([
    'setIsNotesClicked',
    'setActiveNoteId',
  ]);
  const { setSelectedNote, setSelectedNoteToMove, selectedNote } =
    useNotesStore();
  const { salinaToken } = useAuthStore();
  const { pathname } = useLocation();
  const documentroute = pathname.includes('document');
  const transcriptionsroute =
    pathname.includes('transcriptions') || pathname.includes('chat');
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { folderIdPath, noteId } = useParams();
  const [isHover, setIsHover] = useState(false);
  const navigate = useNavigate();

  /**
   * Handles the selection of a note and navigates to the note's detail page.
   */
  const handleSelected = () => {
    setSelectedNote(item);
    if (transcriptionsroute || documentroute) {
      setIsNotesClicked(true);
      setActiveNoteId(item?._id);
    } else {
      if (folderIdPath) {
        navigate(`/notes/folders/${folderIdPath}/${item?._id}`);
      } else {
        navigate(`/notes/${item?._id}`);
      }
      toggle(true);
    }
  };

  // For delete
  const { deleteNote } = useNotes();
  const { mutateAsync: deleteNoteMutation } = useMutation(deleteNote);

  const [isDeletingNote, setisDeletingNote] = useState<boolean>(false);

  /**
   * Handles the deletion of a note.
   * @param {string} id - The ID of the note to be deleted.
   */
  const handleDeleteNote = (id: string) => {
    setisDeletingNote(true);
    deleteNoteMutation(id, {
      onSuccess: () => {
        refetch();
        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'Note deleted successfully',
        });
      },
      onError: (error) => {
        setisDeletingNote(false);
        // eslint-disable-next-line no-console
        console.error(error);
      },
    });
  };

  if (!item) {
    return null;
  }

  const title = item?.title?.split('***')[0] || 'Untitled Note'; // Handle empty or missing title

  return (
    <motion.div {...slideUp} layout>
      <CardHoverWrapper
        className={cn(
          'group/parent rounded-md hover:cursor-pointer hover:bg-hover-collection-card',
          selectedNote?._id === item._id &&
            !transcriptionsroute &&
            !documentroute &&
            noteId
            ? 'bg-hover-card shadow-shadow-main/15'
            : 'bg-card-main',
        )}
        key={item._id}
        onMouseEnter={() => setIsHover(true)}
        onMouseLeave={() => setIsHover(false)}
      >
        <div
          className={cn(
            'flex h-[100px] w-full justify-between gap-[10px] overflow-hidden rounded-t-md p-4',
          )}
          onClick={() => {
            if (transcriptionsroute || documentroute) {
              setIsNotesClicked(true);
              setActiveNoteId(item?._id);
            } else {
              handleSelected();
            }
          }}
        >
          <div
            className={`${item?.images?.length !== 0 ? 'max-w-[300px]' : 'w-full'}`}
          >
            <p
              className="mb-1 line-clamp-1 break-all text-start text-[16px] font-semibold"
              title={title}
              dangerouslySetInnerHTML={{
                __html: title,
              }}
            />
            <span
              className="line-clamp-3 w-full max-w-[300px] overflow-y-hidden break-words text-left text-xs"
              dangerouslySetInnerHTML={{
                __html: (() => {
                  try {
                    // Try parsing as JSON first
                    let parsedContent;
                    try {
                      parsedContent = JSON.parse(item.content);
                    } catch {
                      // If JSON parsing fails, try legacy HTML/string format
                      return (
                        item.content
                          ?.split('***')
                          .join("</p><p style='padding-top: 15px'>") ||
                        'Empty note'
                      );
                    }

                    // Extract text content from BlockNote JSON structure
                    if (Array.isArray(parsedContent)) {
                      return parsedContent
                        .map((block: any) => {
                          if (!block.content) return '';
                          return block.content
                            .map((contentItem: any) => contentItem.text || '')
                            .join(' ');
                        })
                        .filter(Boolean)
                        .join(' ');
                    }

                    return 'Empty note';
                  } catch (error) {
                    // Fallback to original content with basic formatting
                    return (
                      item.content
                        ?.split('***')
                        .join("</p><p style='padding-top: 15px'>") ||
                      'Empty note'
                    );
                  }
                })(),
              }}
            ></span>
          </div>

          {item?.images?.length !== 0 && (
            <div className="flex min-w-[100px] items-center justify-center rounded-md">
              <img
                // src={item?.images[0]}
                src={getImageUrl(
                  `${item?.images[0]}`,
                  salinaToken.access_token,
                )}
                alt="Article Logo"
                className="h-20 w-full rounded-md object-cover"
              />
            </div>
          )}
        </div>
        <div className="flex min-h-[33px] items-center justify-between rounded-b-md bg-card-main p-2 px-4">
          <div className="flex items-center gap-2">
            {item?.article_url === '' ? (
              <Icon.SalinaFavicon className="h-5 w-5 rounded-full text-[#939393] group-hover/parent:text-accent-main" />
            ) : (
              <img
                className="h-5 w-5 rounded-full"
                src={getImageUrl(
                  // `https://www.google.com/s2/favicons?domain=${item?.website?.url}`,
                  `https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=http://${item?.website?.url}`,
                  salinaToken.access_token,
                )}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src =
                    'https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=http://undefined&size=16';
                }}
                alt="salina_logo"
              />
            )}

            <a
              className="text-sm font-normal"
              href={item?.article_url}
              target="_blank"
              rel="noreferrer"
            >
              {item?.website?.url}
            </a>
          </div>

          <div
            className="flex"
            onMouseEnter={() => setIsHover(true)}
            onMouseLeave={() => setIsHover(false)}
          >
            <p
              className={`text-xxs font-medium ${isHover && !noteId ? 'hidden' : ''}`}
            >
              {format(
                new Date(item?.date_created).setHours(
                  new Date(item?.date_created).getHours() + 8,
                ) || new Date(),
                'MMMM d yyyy',
              )}
            </p>
            <div
              className={`flex items-center gap-3 ${isHover && !noteId ? '' : 'hidden'}`}
            >
              {/* <TooltipWrapper side="bottom" content="Tags">
                <div
                  className="cursor-pointer hover:bg-hover-main p-[2px] rounded-md"
                  onClick={() => {
                    if (!isDeletingNote) {
                      if (makewithairoute || documentroute) {
                        setIsNotesClicked(true);
                        setActiveNoteId(item?._id);
                      } else {
                        handleSelected();
                      }
                    }
                  }}
                >
                  <Icon.Tags className="w-4 h-4 text-icon-main" />
                </div>
              </TooltipWrapper> */}

              <TooltipWrapper side="bottom" content="Edit">
                <div
                  className="cursor-pointer rounded-md p-[2px] hover:bg-hover-main"
                  onClick={() => {
                    if (!isDeletingNote) {
                      if (transcriptionsroute || documentroute) {
                        setIsNotesClicked(true);
                        setActiveNoteId(item?._id);
                      } else {
                        handleSelected();
                      }
                    }
                  }}
                >
                  <Icon.PencilOutlined className="h-4 w-4 text-icon-main" />
                </div>
              </TooltipWrapper>

              <TooltipWrapper side="bottom" content="Move to Folder">
                <div
                  className="cursor-pointer rounded-md p-[2px] hover:bg-hover-main"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isDeletingNote) {
                      setSelectedNoteToMove(item?._id);
                      setModalConfig({
                        modalOpen: true,
                        modalChildren: (
                          <MoveToFolderModal
                            folderType="notes"
                            folderIdPath={folderIdPath}
                            refetch={refetch}
                          />
                        ),
                        modalClass: 'w-[40rem] pt-4 px-6 pb-8',
                      });
                    }
                  }}
                >
                  <Icon.Move className="h-4 w-4 text-icon-main" />
                </div>
              </TooltipWrapper>

              <TooltipWrapper side="bottom" content="Delete">
                <Button
                  variant="ghost"
                  id="delete-button-singlenote"
                  disabled={isDeletingNote}
                  onClick={() => handleDeleteNote(item?._id)}
                  className="h-fit cursor-pointer rounded-md p-[2px] hover:bg-hover-main"
                >
                  {isDeletingNote ? (
                    <motion.div
                      animate={{
                        rotate: -360,
                      }}
                      transition={{
                        duration: 1,
                        repeat: Infinity,
                      }}
                    >
                      <AiOutlineLoading3Quarters className="h-4 w-4 text-icon-main" />
                    </motion.div>
                  ) : (
                    <Icon.DeleteOutlined className="h-4 w-4 text-icon-main" />
                  )}
                </Button>
              </TooltipWrapper>
            </div>
          </div>
        </div>
      </CardHoverWrapper>
    </motion.div>
  );
};

export default SingleNoteCard;
