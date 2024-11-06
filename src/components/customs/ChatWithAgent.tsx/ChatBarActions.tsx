/* eslint-disable import/no-cycle */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { CloseCircleOutlined } from '@/assets/icons';
import { Button, Input } from '@/components/ui';
import { Switch } from '@/components/ui/switch';
import useUpload from '@/hooks/useUpload';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { homeLang } from '@/lib/lang/homeLang';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { Film } from 'lucide-react';
import { useRef } from 'react';
import { AiOutlineUser } from 'react-icons/ai';
import { LiaFileAlt } from 'react-icons/lia';
import SearchPopover from '../SearchBar/SearchPopover';
import { Hide } from './ChatBar';

interface Props {
  handleClearAgent?: () => void;
  hide?: Hide;
}

const ChatBarActions = ({ handleClearAgent, hide }: Props) => {
  const { fileList, setFileList } = useFileStore();
  const { chat } = useChatStore(['chat']);
  const { handleSelectFile } = useUpload();
  const { selectedAgent, setIsSuggestReply } = useChatroomStore();

  const {
    setShowAgentSidebar,
    useImageGenerator,
    generateImage,
    setUseImageGenerator,
    setGenerateImage,
  } = useMainStore([
    'useImageGenerator',
    'generateImage',
    'setUseImageGenerator',
    'setGenerateImage',
    'setShowAgentSidebar',
  ]);

  const hiddenFileInput = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    if (hiddenFileInput && hiddenFileInput.current) {
      hiddenFileInput.current.click();
    }
  };

  return (
    <div className="w-full flex items-center justify-between gap-2">
      <div className="flex items-center justify-start gap-2">
        {!hide?.webSearch && <SearchPopover />}

        {!hide?.docs && fileList.length > 0 && !chat.botIsTyping ? (
          <Button
            id="remove-file-button-chatbar"
            title={fileList[0].name}
            variant="outline"
            className="text-xs font-medium h-6 px-2 py-1 flex items-center gap-1 bg-white"
            // onClick={() => handleClick()}
            icon={
              <CloseCircleOutlined
                className="hover:fill-primary-500"
                onClick={() => setFileList([])}
              />
            }
            disabled={
              !!(
                chat.fileProgress &&
                chat.fileProgress <= 100 &&
                chat.fileStatus === 'Processing'
              )
            }
          >
            {ellipseText(fileList[0].name, 25)}
          </Button>
        ) : (
          <Button
            id="add-file-button-chatbar"
            variant="outline"
            className="text-xs font-medium h-6 px-2 py-1 flex items-center gap-1 bg-white"
            disabled={!!useImageGenerator}
            onClick={handleClick}
          >
            <LiaFileAlt />

            <Input
              id="file-input-chatbaraction"
              type="file"
              multiple={false}
              onChange={handleSelectFile}
              ref={hiddenFileInput}
              className="hidden"
              accept="application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.presentationml.presentation, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/plain, text/csv"
              // disabled={!!generateImage}
            />
          </Button>
        )}
        <Button
          id="film-button-chatbar"
          key="file"
          variant="outline"
          className="text-xs font-medium h-6 px-2 py-1 flex items-center gap-1 bg-white"
          disabled
        >
          <Film height={14} className="m-0 p-0" />
        </Button>

        <Button
          id="video-button-chatbar"
          key="video"
          variant="outline"
          className="text-xs font-medium h-6 px-2 py-1 flex items-center gap-1 bg-white"
          onClick={() => {
            setShowAgentSidebar(true);
            // setCurrentChatId(id);
          }}
          disabled={
            chat.progressLoading ||
            !!useImageGenerator ||
            !!(
              chat.fileProgress &&
              chat.fileProgress <= 100 &&
              chat.fileStatus === 'Processing'
            )
          }
        >
          <AiOutlineUser className="m-0 p-0 h-[14px] w-[14px]" />
        </Button>

        {/* <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="text-xs font-medium h-6 px-2 py-1 flex items-center gap-1 border-0"
              //   onClick={() => setMorePopoverOpen(!morePopoverOpen)}
            >
              <MoreHorizontal width={16} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-auto bg-white p-1 rounded-md shadow-sm"
            align="start"
          >
            <DropdownMenuGroup>
              <DropdownMenuItem
                key="video"
                textValue="video"
                className="cursor-pointer flex items-center gap-1"
                disabled
              >
                <Film height={14} className="m-0 p-0" /> Video
              </DropdownMenuItem>
              <DropdownMenuItem
                key="agents"
                textValue="agents"
                className="cursor-pointer flex items-center justify-start gap-1"
                onClick={() => setShowAgentSidebar(true)}
                disabled={!!useImageGenerator}
              >
                <img src={BuboyIconSmall} alt="" className="mx-1.5" /> Agents
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu> */}
      </div>
      <div className=" flex items-center justify-end gap-2 pl-2">
        {selectedAgent && handleClearAgent && (
          <Button
            id="clear-agent-button-chatbar"
            variant="outline"
            className="bg-white h-6 text-sm font-medium text-[#0F172A]"
            size="sm"
            onClick={handleClearAgent}
          >
            Clear Agent
          </Button>
        )}
        <div className="gap-2 flex items-center">
          <Switch
            checked={generateImage}
            onCheckedChange={(checked) => {
              setIsSuggestReply(false);
              setGenerateImage(checked);
              setUseImageGenerator(checked);
            }}
          />
          <span className="text-sm font-medium">
            {homeLang.searchBar.generateToggle}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ChatBarActions;
