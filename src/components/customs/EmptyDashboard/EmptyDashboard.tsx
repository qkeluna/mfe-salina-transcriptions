/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { emptyDashboardLang } from '@/lib/lang/emptyDashboardLang';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { useLocation, useNavigate } from 'react-router-dom';

interface Props {
  create?: () => void;
  isLoading?: boolean;
  className?: string;
  customMessage?: {
    heading?: string;
    label?: string;
    cta?: string;
    icon?: React.ReactNode;
  };
}

const EmptyDashboard = ({
  create,
  isLoading,
  className,
  customMessage,
}: Props) => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  const { setCurrentTab } = useMakeWithAiStore();

  const getEmptyMessage = () => {
    switch (currentPath) {
      case '/chats/home':
        return emptyDashboardLang.Page.Chats;
      case '/notes':
        return emptyDashboardLang.Page.Notes;
      case '/files':
        return emptyDashboardLang.Page.Files;
      case '/transcriptions/makewithsalina':
        return emptyDashboardLang.Page.MakeWithAi;
      default:
        return {
          heading: customMessage?.heading || 'No items found',
          label:
            customMessage?.label ||
            'You don’t have any items yet, start creating some.',
          cta: customMessage?.cta || '',
          icon: customMessage?.icon || <Icon.Folder className="text-black" />,
        };
    }
  };

  const emptyMessage = getEmptyMessage();
  return (
    <div
      className={cn(
        'mt-16 flex h-full w-full flex-col items-center justify-center gap-4 text-text-paragraph',
        className,
      )}
    >
      <div className="rounded-full bg-[#ECECEC] p-7">{emptyMessage.icon}</div>
      <div className="flex flex-col items-center gap-2">
        <p className="font-semibold text-accent-main">{emptyMessage.heading}</p>
        <p className="text-center">
          {emptyMessage.label}{' '}
          <span
            onClick={() => {
              if (currentPath === '/notes' && typeof create === 'function') {
                create();
              } else if (currentPath === '/transcriptions/makewithsalina') {
                setCurrentTab('all');
              } else {
                navigate(MAIN_ROUTES.HOME);
              }
            }}
            className={cn(
              'cursor-pointer text-center font-semibold text-primary-500 underline',
              isLoading && 'pointer-events-none opacity-50',
            )}
          >
            {emptyMessage.cta}
          </span>
        </p>
      </div>
    </div>
  );
};

export default EmptyDashboard;
