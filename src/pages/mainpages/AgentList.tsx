/* eslint-disable no-underscore-dangle */
import AgentCard from '@/components/customs/Agents/AgentCard';
import AgentsComponent from '@/components/customs/Agents/AgentsComponent';
import DropdownSort from '@/components/customs/Agents/DropdownSort/DropdownSort';
import AgentListSearchBar from '@/components/customs/SearchBar/AgentListSearchBar';
import AgentCardSkeleton from '@/components/customs/Skeletons/AgentCardSkeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { homePageService } from '@/dataServices/buboy/homepage';
import { agentTagsService } from '@/dataServices/buboy/tags';
import { getInitials } from '@/lib/helpers/getInitials';
import { toTitleCase } from '@/lib/helpers/toTitleCase';
import { SORT_LIKES } from '@/lib/lang/agentLang';
import { homeLang } from '@/lib/lang/homeLang';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { PlusCircleIcon } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { RxMixerHorizontal } from 'react-icons/rx';
import { useInView } from 'react-intersection-observer';
import { useNavigate, useSearchParams } from 'react-router-dom';

const AgentList = () => {
  const navigate = useNavigate();
  const { getInfiniteAgents } = homePageService();
  const { getAgentTags } = agentTagsService();

  const { filter, setFilter, searchAgent, sort, setSort } = useAgentListStore([
    'filter',
    'setFilter',
    'searchAgent',
    'sort',
    'setSort',
  ]);

  const categoryRef = useRef<HTMLDivElement>(null);

  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get('category');
  const sortParams = searchParams.get('sort');

  const {
    data: agentsData,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = getInfiniteAgents(
    {
      limit: 10,
      agent_sort: filter?.agent_sort,
      sort,
      agent_tags: filter?.agent_tags,
      agent_name: searchAgent,
    },
    category !== undefined,
  );

  const agentsDataMemo = useMemo(() => {
    if (agentsData) {
      return agentsData.pages.flatMap((page) => page.data);
    }
    return [];
  }, [agentsData]);

  const {
    data: agentTagsData,
    // hasNextPage,
    // fetchNextPage,
    // fetchPreviousPage,
  } = getAgentTags({ limit: 10 });

  const agentTagsMemo = agentTagsData
    ? agentTagsData.pages.flatMap((page) => page.data)
    : [];

  const tags =
    agentTagsMemo.length > 0
      ? agentTagsMemo.map((item) => ({
          label: item._id.agent_tags,
          value: item._id.agent_tags.toLowerCase(),
        }))
      : [];

  const { inView } = useInView({
    /* Optional options */
    threshold: 0,
  });

  const { ref: agentRef, inView: agentInview } = useInView({ threshold: 0 });

  const categoriesMemo: Array<{ label: string; value: string }> = !inView
    ? [...SORT_LIKES, ...tags]
    : tags;

  useEffect(() => {
    if (agentInview) {
      if (hasNextPage) {
        fetchNextPage();
      }
    }
  }, [agentInview, hasNextPage]);

  useEffect(() => {
    if (category) {
      setFilter(
        SORT_LIKES.map((item) => item.value).includes(category)
          ? {
              agent_sort: category as any,
              agent_tags: undefined,
            }
          : { agent_tags: category as any, agent_sort: undefined },
      );
    } else if (!sortParams && !category) {
      setSearchParams({ category: 'top_all_time' });
    }
  }, [category, sortParams]);

  useEffect(() => {
    if (sortParams) {
      setSort(sortParams);
    }
  }, [sortParams]);

  //   useEffect(() => {
  //     if (categoryRef && categoryRef.current && !inView) {
  //       categoryRef.current.scrollLeft = categoryRef.current.scrollWidth;
  //     }
  //   }, [categoriesMemo]);

  return (
    <div className="rounded-lg w-full p-4 px-20 scrollbar">
      <div className="mt-2 mb-6">
        <AgentListSearchBar />
      </div>

      <ToggleGroup
        type="single"
        onValueChange={(value) => {
          setSearchParams({ category: value });
        }}
        className="flex w-full space-x-[0.39rem]"
        ref={categoryRef}
        value={searchParams.get('category') as string}
      >
        {/* <div ref={ref} /> */}
        {categoriesMemo.map((item) => (
          <ToggleGroupItem
            value={item.value}
            aria-label={item.label}
            key={item.value}
            className={`flex w-auto whitespace-nowrap ${
              (searchParams.get('category') as string) === item.value &&
              '!bg-primary-500 !text-white'
            }`}
          >
            {toTitleCase(item.label)}
          </ToggleGroupItem>
        ))}

        <DropdownSort icon={<RxMixerHorizontal />} />
      </ToggleGroup>

      <div className="mx-28 flex flex-col gap-3 pb-10 pt-12">
        <AgentsComponent
          heading={homeLang.agents.secondHeading}
          subHeading={homeLang.agents.secondSubHeading}
          icon={<PlusCircleIcon className="mt-2.5" />}
          onClick={() => navigate(MAIN_ROUTES.AGENTS.CREATE_CHAT)}
          className="border"
        />
        {isLoading
          ? Array.from({ length: 3 }, (_, index) => (
              <AgentCardSkeleton key={`skeleton-${index}`} />
            ))
          : agentsDataMemo.length > 0 &&
            agentsDataMemo.map((item) => (
              <AgentCard
                key={item._id}
                icon={
                  <Avatar>
                    <AvatarImage src={item.avatar as string} />
                    <AvatarFallback className="flex items-center justify-center bg-white w-full border">
                      {getInitials(item.agent_name)}
                    </AvatarFallback>
                  </Avatar>
                }
                title={item.agent_name}
                description={item.agent_description}
                missions={item.agent_share_count}
                likes={item.agent_likes_count}
              />
            ))}
        {isFetchingNextPage && <AgentCardSkeleton key="skeleton-loading" />}
        <div ref={agentRef} />
      </div>
    </div>
  );
};

export default AgentList;
