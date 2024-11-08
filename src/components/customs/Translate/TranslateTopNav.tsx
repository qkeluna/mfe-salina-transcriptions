import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { CSSPlugin } from 'gsap';
import { gsap } from 'gsap/all';
// import TranslateSlidingTopNav from './TranslateSlidingTopNav';
import { useEffect } from 'react';
// import useTranslate from '@/hooks/useTranslate';
// import useTranslate from '@/hooks/useTranslate';
// import { allLanguage } from '@/lib/static/languages/Languages';
import { useSearchParams } from 'react-router-dom';
import SlidingTopNav from '../Chat/SlidingTopNav';

const TOP_NAV_ITEMS = [
  // {
  //   type: <span className="flex items-center gap-2">Yandex</span>,
  //   id: 'yandex',
  // },
  {
    type: <span className="flex items-center gap-2">Google</span>,
    id: 'google',
  },
  {
    type: <span className="flex items-center gap-2">GPT</span>,
    id: 'gpt',
  },
  {
    type: <span className="flex items-center gap-2">Sieve</span>,
    id: 'sieve',
  },
];

const TranslateTopNav = () => {
  gsap.registerPlugin(CSSPlugin);

  const [searchParams] = useSearchParams();

  const translationServiceFromParams = searchParams.get('translationService');

  const { selectedPlatform, setSelectedPlatform } = useTranslatedStore([
    'selectedPlatform',
    'setSelectedPlatform',
  ]);

  const { filterContainer, selectedFilter } = SlidingTopNav({
    filterOptions: TOP_NAV_ITEMS,
    parentContainerClassname:
      'mx-auto my-1 shadow-inner rounded-md bg-language-dropdown-nav p-[0.3125rem] text-sm text-text-paragraph h-10 ',
    bgElementClassname: 'rounded-md bg-background-main',
    // labelClassname: 'bg-red-500',
    // onSelect: handlePlatformSelect,
    defaultValue: selectedPlatform || translationServiceFromParams || 'google',
  });

  useEffect(() => {
    setSelectedPlatform(selectedFilter);
  }, [selectedFilter]);

  return <div>{filterContainer}</div>;
};

export default TranslateTopNav;
