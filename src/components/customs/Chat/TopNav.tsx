import { gsap } from 'gsap/all';
import { CSSPlugin } from 'gsap';
import ChatBubble from '@/assets/icons/ChatBubble';
import BookIcon from '@/assets/icons/BookIcon';
import Wand from '@/assets/icons/Wand';
import SlidingTopNav from './SlidingTopNav';

const TOP_NAV_ITEMS = [
  {
    type: (
      <span className="flex items-center gap-2">
        <div className="h-5 w-5 rounded-full bg-[#E7EFF5] flex items-center justify-center">
          <ChatBubble className="" />
        </div>{' '}
        Chat
      </span>
    ),
    id: 'chat',
  },
  {
    type: (
      <span className="flex items-center gap-2">
        <div className="h-5 w-5 rounded-full bg-[#E7EFF5] flex items-center justify-center">
          <BookIcon className="" />
        </div>{' '}
        Learn
      </span>
    ),
    id: 'learn',
  },
  {
    type: (
      <span className="flex items-center gap-2">
        <div className="h-5 w-5 rounded-full bg-[#E7EFF5] flex items-center justify-center">
          <Wand className="" />
        </div>{' '}
        Create
      </span>
    ),
    id: 'create',
  },
];

const TopNav = () => {
  gsap.registerPlugin(CSSPlugin);

  const { filterContainer } = SlidingTopNav({
    filterOptions: TOP_NAV_ITEMS,
    parentContainerClassname:
      'mx-auto mt-[0.5rem] mb-[1rem] shadow-inner rounded-md bg-background-500 p-[0.3125rem] text-sm font-semibold text-[#0F172A] h-10',
    bgElementClassname: 'rounded-md',
    // labelClassname: 'bg-red-500',
  });

  return <div>{filterContainer}</div>;
};

export default TopNav;
