import { Avatar, AvatarImage } from '@/components/ui/avatar';
import Heading from '../Typography/Heading';

// interface Props {
//     sources: // use this soon
// }

const Sources = () => {
  return (
    <div className="w-full">
      <Heading level={6} className="font-semibold">
        Sources
      </Heading>
      <div className="my-2 flex justify-evenly items-center gap-2 w-full">
        <div className="flex flex-col bg-slate-200 rounded-md px-4 py-2">
          <span className="text-xs">
            The 38 Essential Restaurants in Singapore
          </span>
          <div className="flex items-center justify-start gap-3 ">
            <Avatar className="h-4 w-4">
              <AvatarImage src="https://github.com/shadcn.png" />
            </Avatar>
            <span className="text-xs">Eater - 1 </span>
          </div>
        </div>
        <div className="flex flex-col bg-slate-200 rounded-md px-4 py-2">
          <span className="text-xs">
            The 38 Essential Restaurants in Singapore
          </span>
          <div className="flex items-center justify-start gap-3">
            <Avatar className="h-4 w-4">
              <AvatarImage src="https://github.com/shadcn.png" />
            </Avatar>
            <span className="text-xs">Eater - 1 </span>
          </div>
        </div>
        <div className="flex flex-col bg-slate-200 rounded-md px-4 py-2">
          <span className="text-xs">
            The 38 Essential Restaurants in Singapore
          </span>
          <div className="flex items-center justify-start gap-3">
            <Avatar className="h-4 w-4">
              <AvatarImage src="https://github.com/shadcn.png" />
            </Avatar>
            <span className="text-xs">Eater - 1 </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sources;
