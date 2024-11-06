import SortIcon from '@/assets/icons/SortIcon';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Props {
  setSort: React.Dispatch<React.SetStateAction<string>>;
}

const SortMyAgents = ({ setSort }: Props) => {
  return (
    <Select onValueChange={(value) => setSort(value)}>
      <SelectTrigger className="w-full m-0 gap-2 p-2 text-sm min-w-[130px]">
        <SelectValue
          placeholder={
            <div className="flex items-center gap-2 text-[.875rem]">
              <SortIcon className="h-4 w-4" /> Sort
            </div>
          }
        />
      </SelectTrigger>
      <SelectContent align="end">
        <SelectItem value="agent-name-asc">A - Z</SelectItem>
        <SelectItem value="agent-name-desc">Z - A</SelectItem>
        <SelectItem value="date-created-desc">Latest</SelectItem>
        <SelectItem value="date-created-asc">Oldest</SelectItem>
      </SelectContent>
    </Select>
  );
};

export default SortMyAgents;
