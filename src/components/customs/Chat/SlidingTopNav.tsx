import { useState, useRef, useEffect, ChangeEvent } from 'react';
import { cn } from '@/lib/utils';

interface FilterOption {
  type: React.ReactNode;
  id: string;
}

interface UseFilterAnimationProps {
  //   defaultFilterId: string;
  filterOptions: FilterOption[];
  bgElementClassname?: string;
  parentContainerClassname?: string;
  labelClassname?: string;
  defaultValue?: string;
  // onSelect?: (selectedFilter: string) => void;
}

interface UseFilterAnimationResult {
  filterContainer: JSX.Element;
  selectedFilter: string;
}

const SlidingTopNav = ({
  filterOptions,
  bgElementClassname,
  parentContainerClassname,
  labelClassname,
  // onSelect,
  defaultValue,
}: UseFilterAnimationProps): UseFilterAnimationResult => {
  const defaultSelectedElement = defaultValue || filterOptions[0]?.id;

  const animationRef = useRef<HTMLSpanElement | null>(null);
  const [selectedFilter, setFilter] = useState<string>(defaultSelectedElement);

  useEffect(() => {
    const selectedLabel = document.getElementById(defaultSelectedElement);
    const parentLabel = selectedLabel?.parentElement;

    if (animationRef.current && parentLabel) {
      animationRef.current.style.width = `${parentLabel.offsetWidth}px`;
      animationRef.current.style.left = `${parentLabel.offsetLeft}px`;
    }
  }, []);

  const handleFilterChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const inputElement = event.target;
    const parentLabel = inputElement.parentElement;

    if (animationRef.current && parentLabel) {
      animationRef.current.style.width = `${parentLabel.offsetWidth}px`;
      animationRef.current.style.left = `${parentLabel.offsetLeft}px`;
      animationRef.current.style.top = `${parentLabel.offsetTop}px`;
    }

    setFilter(event.target.id);

    // if (onSelect) {
    //   onSelect(event.target.id);
    // }
  };

  const filterElements = filterOptions.map((option) => (
    <label
      key={`filterOption${option.id}`}
      htmlFor={option.id}
      className={cn(
        'cursor-pointer py-[0.375rem] px-[0.75rem] h-8',
        labelClassname,
      )}
    >
      <input
        onChange={handleFilterChange}
        className="hidden"
        type="radio"
        name="plan"
        id={option.id}
        checked={option.id === selectedFilter}
      />
      {option.type}
    </label>
  ));

  // mb-10 shadow-inner rounded-full bg-slate-100/80

  const filterContainer = (
    <div
      className={cn(
        'flex items-center isolate w-fit relative',
        parentContainerClassname,
      )}
    >
      {filterElements}

      <span
        ref={animationRef}
        className={cn(
          'absolute bg-white h-8 -z-10 transition-all ease-out duration-300 shadow-sm',
          bgElementClassname,
        )}
      />
    </div>
  );

  return { filterContainer, selectedFilter };
};

export default SlidingTopNav;
