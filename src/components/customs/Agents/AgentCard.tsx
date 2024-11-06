/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { Rocket, ThumbsUp } from 'lucide-react';
import { abbreviateNumber } from '@/lib/helpers/numberFormat';
import { ellipseText } from '@/lib/helpers/ellipseText';
import Heading from '../Typography/Heading';
import SubHeading from '../Typography/SubHeading';

interface Props {
  title: string;
  description: string;
  icon: React.ReactNode;
  onClick?: () => void;
  missions: number;
  likes: number;
}

const AgentCard = ({
  title,
  description,
  icon,
  onClick,
  missions,
  likes,
}: Props) => {
  return (
    <div
      className="w-full bg-white rounded-md px-5 py-4 cursor-pointer flex items-start justify-start gap-3 hover:bg-slate-200 border"
      onClick={onClick}
      key={title.toLowerCase()}
    >
      {icon}
      <div className="flex flex-col items-start justify-evenly gap-1">
        <div className="flex flex-col items-start mb-1">
          <Heading level={6} className="font-semibold">
            {ellipseText(title, 75)}
          </Heading>
          <SubHeading className="whitespace-normal text-xs">
            {ellipseText(description, 155)}
          </SubHeading>
        </div>

        <div className="flex items-center justify-start gap-3 w-full">
          <div className="flex items-center gap-1">
            <Rocket width={16} height={16} />
            <span className="font-medium text-xs">
              {abbreviateNumber(missions)} missions
            </span>
          </div>
          <div className="flex items-center gap-1">
            <ThumbsUp width={16} height={16} />
            <span className="font-medium text-xs">
              {abbreviateNumber(likes)} likes
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentCard;
