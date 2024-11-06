/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import { SORT_LIKES } from '@/lib/lang/agentLang';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
// import { Button } from '@/components/ui';
// import PlusCircled from '@/assets/icons/PlusCircled';
// import { agentTagsService } from '@/dataServices/buboy/tags';
// import { useAuthStore } from '@/zustand/stores/authStore';
// import { mainStore, modalConfigInitial } from '@/zustand/stores/mainStore';
import { Scroll } from '@/assets/icons';
import ArrowLeft from '@/assets/icons/ArrowLeft';
import Book from '@/assets/icons/Book';
import Keyboard from '@/assets/icons/Keyboard';
import Laptop from '@/assets/icons/Laptop';
import MagnifyingGlass from '@/assets/icons/MagnifyingGlass';
import Pencil from '@/assets/icons/Pencil';
import Phone from '@/assets/icons/Phone';
import { useTheme } from '@/components/ui/theme-provider';
import { toast } from '@/components/ui/use-toast';
import { agentTagsService } from '@/dataServices/buboy/tags';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
// import { Key } from 'lucide-react';
// import { Airplane } from '@/assets/icons';
// import AgentListSearchBar from '../SearchBar/AgentListSearchBar';
// import CreateAgentModalContent from '../Agents/MyAgents/CreateAgentModalContent';
interface Props {
  refetch: () => void;
}
interface Tag {
  label: string;
  icon: React.ReactElement;
}

const categories: Tag[] = [
  { label: 'blog writing', icon: <Keyboard className="w-6" /> },
  { label: 'social media', icon: <Phone className="w-4 h-6" /> },
  { label: 'script writing', icon: <Scroll className="w-4 h-6" /> },
  { label: 'general writing', icon: <Pencil className="w-4 h-6" /> },
  { label: 'research', icon: <MagnifyingGlass className="w-5" /> },
  { label: 'programming', icon: <Laptop className="w-5" /> },
  { label: 'learning', icon: <Book className="w-5" /> },
];

const SidePanel = ({ refetch }: Props) => {
  const navigate = useNavigate();
  const {
    setSort,
    setFilter,
    setSelectedSortLabel,
    isCategoryClicked,
    setIsCategoryClicked,
  } = useAgentListStore([
    'setSort',
    'setFilter',
    'setSelectedSortLabel',
    'isCategoryClicked',
    'setIsCategoryClicked',
  ]);
  const { getTag } = agentTagsService();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tagCounts, setTagCounts] = useState<any>({});
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const category = searchParams.get('category');
  const sortParams = searchParams.get('sort');

  const { theme } = useTheme();

  // const { user } = useAuthStore();

  // const { data: agentTagsData } = getAgentTags({ limit: 10 });

  // const agentTagsMemo = agentTagsData
  //   ? agentTagsData.pages.flatMap((page) => page.data)
  //   : [];

  // const tags =
  //   agentTagsMemo.length > 0
  //     ? agentTagsMemo.map((item) => ({
  //         label: item._id.agent_tags,
  //         value: item._id.agent_tags.toLowerCase(),
  //       }))
  //     : [];
  const categoriesCounts = categories.map((val) => ({
    ...val,
    count: tagCounts[val.label] || 0,
  }));

  const handleCategoryClick = (label: string) => {
    setSelectedCategories([label]);
    setSearchParams({ category: label });
    setSelectedSortLabel(label);
    setIsCategoryClicked(true);
  };

  useEffect(() => {
    const agentTagCounts = async () => {
      try {
        const response = await getTag({
          agent_tags: categories.map((val) => val.label),
        });
        setTagCounts(response.tag_counts);
      } catch (error) {
        const { message } = extractServerErrorMessage(error);
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: message,
        });
      }
    };
    agentTagCounts();
  }, []);

  useEffect(() => {
    if (category) {
      const filters = SORT_LIKES.map((item) => item.value).includes(category)
        ? {
            agent_sort: category as any,
            agent_tags: undefined,
          }
        : { agent_tags: category as any, agent_sort: undefined };

      setFilter(filters);
    } else if (!sortParams && !category) {
      setSearchParams({
        sort: 'top_all_time',
      });
      setFilter({});
    }
  }, [category, sortParams]);

  useEffect(() => {
    if (sortParams) {
      setSort(sortParams);
    }
  }, [sortParams]);

  return (
    <div className="grid grid-cols-7 mt-6 gap-2 w-full">
      {isCategoryClicked && (
        <div
          className="px-6 py-2 hover:bg-hover-dropdown duration-500 bg-home-card flex flex-col items-start justify-center h-[111px] w-full cursor-pointer select-none rounded-lg font-semibold text-lg text-text-paragraph"
          onClick={() => {
            navigate(`${MAIN_ROUTES.AGENTS.DEFAULT}`);
            setIsCategoryClicked(false);
            setSelectedSortLabel('Explore Agents');
            refetch();
          }}
        >
          <span>
            <ArrowLeft
              className={cn(
                'size-6 text-[#141B34]',
                theme !== 'light' && 'text-icon-main',
              )}
            />
          </span>
          Back to Explore Agents
        </div>
      )}
      {categoriesCounts
        .filter(
          (val) =>
            !isCategoryClicked || !selectedCategories.includes(val.label),
        )
        .map((val) => {
          return (
            <div
              key={val.label}
              className={`py-2 px-6 ${
                category === val.label && 'bg-[#e8eff4]'
              } capitalize hover:bg-hover-dropdown duration-500 bg-home-card flex items-center justify-start h-[111px] w-full cursor-pointer select-none rounded-lg font-semibold text-lg text-text-paragraph`}
              onClick={() => {
                handleCategoryClick(val.label);
              }}
            >
              <div className="flex flex-col truncate">
                {val.icon}
                <span className="truncate relative break-all">{val.label}</span>

                <div className="text-xs font-normal">
                  {val.count} {val.count > 1 ? 'agents' : 'agent'}
                </div>
              </div>
            </div>
          );
        })}
    </div>
  );
};

export default SidePanel;
