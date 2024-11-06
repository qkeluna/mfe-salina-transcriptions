import ReactMarkdown from 'react-markdown';
import { markDownElements } from '@/hooks/useMarkDown';
import remarkGfm from 'remark-gfm';
import { CONCEPT_MAP } from '@/lib/lang/conceptMapLang';
import { markDownElementsValue } from '@/lib/static/defaultValues';
import UnderMaintenance from '@/assets/undraw_server_down.svg';
import SlidingTopNav from '../Chat/SlidingTopNav';

type ConceptMapProps = {
  response: string;
};

const ConceptMap = ({ response }: ConceptMapProps) => {
  const { filterContainer, selectedFilter } = SlidingTopNav({
    filterOptions: CONCEPT_MAP.TABS,
    parentContainerClassname:
      'mx-auto mt-[0.5rem] mb-[1rem] shadow-inner rounded-md bg-[#E7EFF5] p-[0.3125rem] text-sm font-semibold text-[#0F172A] h-10',
    bgElementClassname: 'rounded-md',
    defaultValue: CONCEPT_MAP.TABS[0].id,
  });

  return (
    <div className="bg-red-300/0 pt-10 pr-10">
      <div className="">{filterContainer}</div>
      {/* <Heading level={3}>Concept Map</Heading> */}

      <div className="mt-8 mb-2 pl-8 w-full">
        {selectedFilter === 'text' ? (
          <ReactMarkdown
            children={response}
            remarkPlugins={[remarkGfm]}
            components={markDownElements(markDownElementsValue)}
          />
        ) : (
          <div className="h-[24rem]">
            <div className="h-full w-full flex flex-col items-center justify-center">
              <img
                src={UnderMaintenance}
                alt="under-construction"
                className="w-max"
              />
              <span className="mt-6 font-bold text-[32px] leading-normal">
                Coming Soon
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConceptMap;
