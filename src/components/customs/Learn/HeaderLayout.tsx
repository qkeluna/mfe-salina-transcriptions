/* eslint-disable consistent-return */
import React, { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Button from '@/components/ui/button';
import Layout from '@/assets/icons/Layout';
import { cn } from '@/lib/utils';
import { LEARNLAYOUTS } from '@/lib/constants';

import {
  GridLayoutTwoIcon,
  GridLayoutOneIcon,
  GridIconEqualSidesIcon,
  GridLayoutOneThirdIcon,
  DottedVerticalIcon,
  Close,
} from '@/assets/icons';
import { defaultLayout } from '@/lib/static/defaultValues';
import { useLearnLayout } from '@/zustand/stores/learnStore';

type HeaderLayoutProps = {
  headerClassName?: string;
  children: React.ReactNode;
  isClosable?: boolean;
  onClose?: () => void;
  isFor: 'chat' | 'transcriptSummary' | 'learn';
};

const LAYOUT_OPTIONS = [
  {
    id: 'learn-whole',
    icon: <GridLayoutOneIcon className="w-4" />,
    value: 'whole',
  },
  {
    id: 'learn-one-thrid-screen',
    icon: <GridLayoutOneThirdIcon className="w-4 fill-red-500" />,
    value: 'default',
  },
  {
    id: 'learn-three-forth',
    icon: <GridLayoutTwoIcon className="w-4" />,
    value: 'threeForth',
  },
  {
    id: 'learn-half',
    icon: <GridIconEqualSidesIcon className="w-4" />,
    value: 'half',
  },
];

const HeaderLayout = ({
  headerClassName,
  children,
  isClosable,
  onClose,
  isFor,
}: HeaderLayoutProps) => {
  // should I use zustand -> the value of layout will be needed in the learn page

  const { setLayout, layout } = useLearnLayout();
  const [activeLayout, setActiveLayout] = useState<string>(layout.activeLayout);

  const setLearnLayout = (
    selectedLayout: 'whole' | 'half' | 'threeForth' | 'default',
  ) => {
    if (selectedLayout === 'default') {
      return setLayout(defaultLayout);
    }

    if (selectedLayout === 'whole') {
      const updatedLayout = {
        ...LEARNLAYOUTS[selectedLayout],
        [isFor]: {
          open: true,
          allowedToOpen: true,
        },
      };
      setLayout(updatedLayout);

      return;
    }

    setLayout(LEARNLAYOUTS[selectedLayout]);
  };

  const dropdownChange = (
    value: 'whole' | 'half' | 'threeForth' | 'default',
  ) => {
    setActiveLayout(value);
    setLearnLayout(value);
  };

  return (
    <div
      className={cn(
        'h-[60px] border-slate-500/10 border-b-2 flex items-center justify-between px-4',
        headerClassName,
      )}
    >
      {children}

      <div className="flex items-center">
        <Button variant="ghost" className="px-2">
          <DottedVerticalIcon className="w-5" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" id="LearnDropDownMedu" className="px-2">
              <Layout className="w-4" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent className="min-w-[1rem] px-2">
            <DropdownMenuRadioGroup
              className="w-max"
              value={activeLayout}
              // @ts-ignore
              onValueChange={dropdownChange}
            >
              {LAYOUT_OPTIONS.map((option) => (
                <DropdownMenuRadioItem
                  id={option.id}
                  key={option.value}
                  isIndicator={false}
                  className="data-[state=checked]:bg-red-500/20 w-max cur cursor-pointer px-2 py-2"
                  value={option.value}
                >
                  {option.icon}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        {layout.activeLayout !== 'whole' && isClosable && (
          <Button onClick={onClose} variant="ghost" className="px-2">
            <Close className="w-5" />
          </Button>
        )}
      </div>
    </div>
  );
};

export default HeaderLayout;
