import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';
import { ReactNode } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import Heading from '../Typography/Heading';
import SubHeading from '../Typography/SubHeading';

interface Props {
  appName: string;
  description: string;
  icon: ReactNode;
  onClick: () => void;
  isConnected: boolean;
  unlink: () => void;
}

const ConnectCard = ({
  appName,
  description,
  icon,
  onClick,
  isConnected,
  unlink,
}: Props) => {
  return (
    <div
      className={cn(
        'flex flex-col justify-between h-full p-4 shadow-sm bg-white border-stroke-card/60 border-[.1rem] transition-all rounded-md relative overflow-hidden group',
      )}
    >
      <div className="flex flex-col justify-start gap-1.5">
        {icon}
        <Heading level={6} className="font-semibold">
          {appName}
        </Heading>
        <SubHeading level={4} className="font-light">
          {description}
        </SubHeading>
      </div>
      <div className="flex items-center justify-end">
        {isConnected ? (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                id="connected-button-connect"
                variant="secondary"
                className='className="font-medium text-sm w-fit mt-6"'
              >
                Connected
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will disconnect your integration to Salina
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={unlink}
                  className="bg-secondary-500 hover:bg-secondary-500"
                >
                  Continue
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : (
          <Button
            id="connect-button-connect"
            variant="outline"
            size="sm"
            className="font-medium text-sm w-fit mt-6"
            onClick={onClick}
          >
            Connect
          </Button>
        )}
      </div>
    </div>
  );
};

export default ConnectCard;
