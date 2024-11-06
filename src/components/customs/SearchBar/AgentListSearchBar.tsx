import { Input } from '@/components/ui';
import { SORT_LIKES } from '@/lib/lang/agentLang';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { SearchIcon } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

const AgentListSearchBar = () => {
  const { setFilter, setSearchAgent } = useAgentListStore([
    'setFilter',
    'setSearchAgent',
  ]);

  const [searchParams] = useSearchParams();
  const category = searchParams.get('category');

  const handleOnchange = async (e: any) => {
    if (e.target.value !== '') {
      setTimeout(() => {
        setSearchAgent(e.target.value);
        setFilter({
          agent_tags: undefined,
          agent_sort: undefined,
        });
      }, 1000);
    } else {
      const filter = SORT_LIKES.map((item) => item.value).includes(
        category as string,
      )
        ? {
            agent_sort: category as any,
            agent_tags: undefined,
          }
        : {
            agent_tags: category as any,
            agent_sort: undefined,
          };
      setSearchAgent('');
      setFilter(filter);
    }
  };

  return (
    <div className="relative w-full">
      <Input
        id="search-input-agentlist"
        type="search"
        placeholder="Search"
        className="pl-10 w-full bg-background-main text-text-paragraph"
        onChange={handleOnchange}
      />
      <div className="absolute top-1/2 left-2 -translate-y-1/2">
        <SearchIcon className="w-5" color="gray" />
      </div>
    </div>
  );
};

export default AgentListSearchBar;
