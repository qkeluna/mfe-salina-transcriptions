/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { AgentDefaultIcon } from '@/assets/icons';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { cn } from '@/lib/utils';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
// eslint-disable-next-line import/extensions
import { useEffect, useState } from 'react';
import { FaRegStar, FaStar } from 'react-icons/fa';

interface CustomAICardProps {
  title?: string;
  description?: string;
  value?: string;
  avatar?: string;
  category?: string;
  onClick?: () => void;
}

const CustomAICard = ({
  title,
  description,
  value,
  onClick,
  avatar,
  category,
}: CustomAICardProps) => {
  const {
    selectedAgent,
    favoriteAgents,
    setFavoriteAgents,
    setIsUnfavorited,
    currentTab,
  } = useMakeWithAiStore();
  const isFavorite = favoriteAgents.some((agent: any) => agent.key === title);
  const [favorite, setFavorite] = useState<boolean>(isFavorite);

  const toggleFavorite = () => {
    setFavorite(!favorite);

    const agentData = {
      key: title,
      label: title,
      description,
      value,
      agent_category: category,
    };

    if (!favorite) {
      setFavoriteAgents(agentData);
    } else {
      setFavoriteAgents(agentData);
    }

    if (favorite === true && currentTab !== 'all') {
      setIsUnfavorited(true);
    }
  };

  useEffect(() => {
    setFavorite(isFavorite);
  }, [isFavorite]);

  return (
    <div
      className={cn(
        'p-2 hover:bg-hover-main cursor-pointer flex items-center gap-4 rounded-md duration-300 w-full',
        selectedAgent?.agent_name === title && 'bg-hover-card rounded-md',
        // isGenerateClicked && 'pointer-events-none opacity-30',
      )}
      onClick={onClick}
    >
      <Avatar className="self-start mt-1 size-4">
        <AvatarImage src={avatar} alt="avatar" />
        <AvatarFallback className="flex items-center justify-center w-full bg-white border border-black/30">
          {/* <Icon icon="svg-spinners:3-dots-fade" /> */}
          <AgentDefaultIcon className="size-4" />
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-col justify-between w-full gap-2">
        <div className="flex items-center justify-between flex-1">
          <p className="text-sm font-semibold line-clamp-1 text-start">
            {' '}
            {title || 'Default Title'}
          </p>
          {favorite ? (
            <FaStar
              id={`${title?.trim().toLowerCase().replace(/\s+/g, '-')}-favorite-icon`}
              className="w-5 h-5 text-yellow-300 cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite();
              }}
            />
          ) : (
            <FaRegStar
              id={`${title?.trim().toLowerCase().replace(/\s+/g, '-')}-favorite-icon`}
              className="w-5 h-5 text-gray-500 cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite();
              }}
            />
          )}
        </div>
        <HoverCard>
          <HoverCardTrigger asChild>
            <p className="text-xs line-clamp-3 text-start">
              {description ||
                'Generate concise summaries of text by analyzing key elements, topics, and structure'}
            </p>
          </HoverCardTrigger>
          <HoverCardContent
            className="px-2 py-1 text-start"
            side="right"
            align="center"
          >
            {description ||
              'Generate concise summaries of text by analyzing key elements, topics, and structure'}
          </HoverCardContent>
        </HoverCard>
      </div>
    </div>
  );
};

export default CustomAICard;
