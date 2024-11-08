/* eslint-disable react/no-array-index-key */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import { useNavigate, useSearchParams } from 'react-router-dom';

import { homePageService } from '@/dataServices/buboy/homepage';
import { agentsData as reconstructData } from '@/lib/helpers/reconstructObject';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useEffect, useMemo, useState } from 'react';
// import useChatHooks from '@/hooks/useChatHooks';
import { Astronaut } from '@/assets/icons';
import PlusCircled from '@/assets/icons/PlusCircled';
import { Button } from '@/components/ui';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatStore } from '@/zustand/stores/chatStore';
import { modalConfigInitial, useMainStore } from '@/zustand/stores/mainStore';
import { SlashIcon } from '@radix-ui/react-icons';
import { useInView } from 'react-intersection-observer';
import DropdownSort from '../Agents/DropdownSort/DropdownSort';
import SortComponent from '../Agents/DropdownSort/SortComponent';
import CreateAgentModalContent from '../Agents/MyAgents/CreateAgentModalContent';
import PopularAgentCard from '../Agents/PopularAgentCard';
import AgentListSearchBar from '../SearchBar/AgentListSearchBar';
import AgentCardSkeleton from '../Skeletons/AgentCardSkeleton';
import SidePanel from './SidePanel';

const AgentsPanel = () => {
  // const { handleSelectAgent } = useChatHooks();

  const {
    setSelectedAgent,
    filter,
    searchAgent,
    setFilter,
    setSelectedSortLabel,
    selectedSortLabel,
    setIsTopSort,
    isCategoryClicked,
    setIsCategoryClicked,
  } = useAgentListStore([
    'filter',
    'searchAgent',
    'setFilter',
    'setSelectedSortLabel',
    'selectedSortLabel',
    'setIsTopSort',
    'isCategoryClicked',
    'setIsCategoryClicked',
    'setSelectedAgent',
  ]);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const category = searchParams.get('sort')!;
  const [selectedAgentType, setSelectedAgentType] = useState<
    string | undefined
  >(undefined);

  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { setAgentDetails } = useChatStore(['setAgentDetails']);
  const { getInfiniteAgents } = homePageService();

  const { ref: agentRef, inView: agentInview } = useInView({ threshold: 0 });

  const {
    data: agentData,
    isLoading,
    hasNextPage,
    fetchNextPage,
    refetch,
    // isFetchingNextPage,
  } = getInfiniteAgents(
    {
      limit: 12,
      agent_sort: category,
      agent_tags: filter?.agent_tags,
      agent_name: searchAgent,
      agent_type: filter.agent_type === 'all' ? undefined : filter.agent_type,
    },
    category !== undefined,
  );

  const agentsDataMemo = useMemo(() => {
    if (agentData) {
      return agentData.pages.flatMap((page) => page.data);
    }
    return [];
  }, [agentData]);

  const agentsData: any = reconstructData(agentsDataMemo);

  const [currentSortLabel, setCurrentSortLabel] = useState('Sort');

  const handleSortSelect = (label: string, isTopSort: boolean) => {
    const alltime = label === 'All Time' ? 'of' : '';
    setSelectedSortLabel(
      isTopSort ? `Top agents ${alltime} ${label}` : `${label} Agents`,
    );
    setIsTopSort(isTopSort);
    setCurrentSortLabel(label);
  };

  useEffect(() => {
    if (agentInview) {
      if (hasNextPage) {
        fetchNextPage();
      }
    }
  }, [agentInview, hasNextPage]);

  return (
    <div className="flex flex-col gap-2 w-full px-5 py-6">
      {isCategoryClicked && (
        <div className="flex gap-4 text-xl items-center mb-5">
          <p
            className="cursor-pointer text-textPrimary-500"
            onClick={() => {
              navigate(`${MAIN_ROUTES.AGENTS.DEFAULT}`);
              setIsCategoryClicked(false);
              setSelectedSortLabel('Explore Agents');
              refetch();
              setSelectedAgentType('all');
            }}
          >
            Explore
          </p>{' '}
          <SlashIcon className="text-textPrimary-500 w-5 h-5" />{' '}
          <p className="capitalize text-xl font-semibold cursor-default hover:underline text-text-paragraph">
            {selectedSortLabel} Agents
          </p>
        </div>
      )}
      <div className="flex justify-between">
        <div
          className={cn(
            'font-semibold text-2xl capitalize text-text-paragraph',
            isCategoryClicked && 'text-5xl font-bold',
          )}
        >
          {selectedSortLabel || 'Explore Agents'}
        </div>
        <div className="flex gap-3">
          <Button
            id="agents-button-panel"
            variant="outline"
            size="default"
            className="w-full items-center px-3 border bg-background-main hover:bg-hover-main text-text-paragraph hover:text-text-paragraph border-stroke-main"
            icon={<Astronaut />}
            onClick={() => navigate(MAIN_ROUTES.AGENTS.MY_AGENTS)}
          >
            My Agents
          </Button>
          <Button
            id="create-agents-button-panel"
            size="default"
            className="w-full items-center px-3"
            icon={<PlusCircled className="w-5" />}
            onClick={() =>
              setModalConfig({
                modalChildren: <CreateAgentModalContent />,
                modalOpen: true,
                modalClass: modalConfigInitial.modalClass,
              })
            }
          >
            Create Agent
          </Button>
        </div>
      </div>
      <SidePanel refetch={refetch} />
      {/* sort */}
      <div className="flex justify-between items-center w-full py-8">
        <div className="flex items-start gap-2">
          <div className="w-[300px]">
            <AgentListSearchBar />
          </div>

          <Select
            value={selectedAgentType}
            onValueChange={(value) => {
              setFilter({
                agent_type: value as 'chat_bot' | 'instruct_bot' | 'all',
              });
              setSelectedAgentType(value);
            }}
          >
            <SelectTrigger className="  m-0 w-[140px] focus:ring-0 focus:outline-0 duration-300 bg-background-main hover:bg-hover-main text-text-paragraph hover:text-text-paragraph border-stroke-main">
              <SelectValue placeholder="Agent Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="instruct_bot">Instruct</SelectItem>
              <SelectItem value="chat_bot">Chat</SelectItem>
            </SelectContent>
          </Select>
          <DropdownSort
            buttonChildClass="flex justify-start -ml-2"
            buttonClassName="w-[140px] bg-background-main hover:bg-hover-main text-text-paragraph hover:text-text-paragraph border-stroke-main"
            name={currentSortLabel}
            sortChildren={<SortComponent onSelectSort={handleSortSelect} />}
          />
        </div>
        <p
          className={`font-medium text-sm ${isLoading && 'hidden'} text-text-paragraph`}
        >
          {agentData?.pages[0].meta.pagination.total}{' '}
          {agentsDataMemo.length > 1 ? 'Agents' : 'Agent'}
        </p>
      </div>

      <div className="font-bold text-3xl capitalize">
        <div className="gap-6 grid grid-cols-[repeat(auto-fill,minmax(400px,1fr))]">
          {isLoading ? (
            [1, 2, 3, 4, 5, 6, 7, 8, 9].map(() => {
              return (
                <div className="w-full">
                  <AgentCardSkeleton key="skeleton-loading" />
                </div>
              );
            })
          ) : agentsData.length > 0 ? (
            agentsData.map((item: any, index: any) => (
              <div key={`${item.title} ${index}`} id={`${item.title} ${index}`}>
                <PopularAgentCard
                  className="bg-card-main h-full"
                  key={`${item.title} ${index}`}
                  items={item}
                  onClick={() => {
                    // handleSelectAgent();
                    setAgentDetails(item);
                    setSelectedAgent(item);
                  }}
                  refetch={refetch}
                />
              </div>
            ))
          ) : (
            <div className="flex items-center justify-center w-screen -ml-12">
              <p className="text-base font-normal">No agents available</p>
            </div>
          )}
          <div ref={agentRef} />
        </div>
      </div>
    </div>
  );
};

export default AgentsPanel;
