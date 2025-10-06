/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { IChat } from '@/lib/typings/IBebotChatHistory';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { ArrowUpWideNarrow } from 'lucide-react';
import { useEffect, useState } from 'react';
import AddAgentsModal from './AddAgentsModal';
import MakeWithAiAgents from './MakeWithAiAgents';
import SearchBar from './SearchBar';

interface Props {
  chatHistoryRefetch: () => void;
  chat: IChat;
  showPdfViewer: boolean;
}

/**
 * Renders the sidebar for making AI-related selections.
 * Handles chat history refetching and manages state for sorting and displaying agents.
 *
 * @param {Function} chatHistoryRefetch - Function to refetch chat history.
 * @param {IChat} chat - The current chat object containing content and sources.
 * @param {boolean} showPdfViewer - Whether to show the PDF viewer.
 */
const MakeWithAiSidebar = ({
  chatHistoryRefetch,
  chat,
  showPdfViewer,
}: Props) => {
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  const [sort, setSort] = useState('');

  const {
    botResponse,
    setCurrentTab,
    setBotResponse,
    isGenerateClicked,
    setMessages,
    setSources,
    isAgentsLoading,
    currentTab,
  } = useMakeWithAiStore();
  const { setModalConfig } = useMainStore(['setModalConfig']);

  useEffect(() => {
    // Effect to update messages when chat history data changes
    if (chat && isGenerateClicked && !botResponse.isTyping) {
      setBotResponse({ botJoinedTextResponse: '' });
      setMessages(chat.content);
      setSources(chat?.sources || []);
    }
  }, [chat, setMessages]);

  return (
    <div className={cn('pt-6', showPdfViewer && 'z-0 opacity-10')}>
      <div className="flex flex-col gap-4">
        <h1 className="px-6 text-xl font-semibold">
          What do you want to make?
        </h1>

        <Tabs
          value={currentTab || 'all'}
          className="flex w-full flex-col gap-4"
          onValueChange={setCurrentTab}
        >
          <div className="flex items-center justify-between px-6">
            <TabsList className="bg-single-folder">
              <TabsTrigger
                id="all-tab-makewithai"
                value="all"
                className="z-10 font-normal data-[state=inactive]:text-placeholder-main"
                disabled={isAgentsLoading}
              >
                All
              </TabsTrigger>
              <TabsTrigger
                id="favorites-tab-makewithai"
                value="favorites"
                className="font-normal data-[state=inactive]:text-placeholder-main"
                disabled={isAgentsLoading}
              >
                Favorites
              </TabsTrigger>
            </TabsList>
            {/* Just remove hidden in add agent button to show */}
            <Button
              icon={<Icon.Plus className="size-4" color="white" />}
              size="sm"
              className="hidden h-9"
              onClick={() =>
                setModalConfig({
                  modalOpen: true,
                  modalChildren: <AddAgentsModal />,
                  modalClass: 'w-screen pt-4 px-6 pb-8 mx-[96px] my-[72px]',
                })
              }
            >
              Add Agent
            </Button>
          </div>

          <div className="flex items-center justify-center px-6">
            <div className="w-full">
              <SearchBar className="w-full" />
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  id="dropdown-button-makewithai"
                  variant="ghost"
                  className="ml-2 flex items-center gap-1 p-2 text-xs font-medium hover:bg-hover-main"
                  onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
                  disabled={botResponse.isTyping}
                >
                  <ArrowUpWideNarrow className="size-5 text-icon-main hover:text-icon-main" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-auto" align="end">
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    id="agent-name-asc-item-makewithai"
                    key="agent-name-asc"
                    textValue="agent-name-asc"
                    className={cn(
                      'flex cursor-pointer items-center gap-1',
                      sort === 'agent-name-asc' && 'bg-hover-main',
                    )}
                    onClick={() => setSort('agent-name-asc')}
                  >
                    A - Z
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    id="agent-name-desc-item-makewithai"
                    key="agent-name-desc"
                    textValue="agent-name-desc"
                    className={cn(
                      'flex cursor-pointer items-center gap-1',
                      sort === 'agent-name-desc' && 'bg-hover-main',
                    )}
                    onClick={() => setSort('agent-name-desc')}
                  >
                    Z - A
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <TabsContent
            value="all"
            className="scrollbar h-[calc(100vh-270px)] px-6 pb-6"
          >
            <MakeWithAiAgents
              sort={sort}
              chatHistoryRefetch={chatHistoryRefetch}
            />
          </TabsContent>
          <TabsContent
            value="favorites"
            className="scrollbar h-[calc(100vh-270px)] px-6 pb-6"
          >
            <MakeWithAiAgents
              sort={sort}
              chatHistoryRefetch={chatHistoryRefetch}
              isFavorite
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default MakeWithAiSidebar;
