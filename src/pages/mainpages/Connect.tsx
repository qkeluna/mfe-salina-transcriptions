import { Gmail, GoogleCalendar } from '@/assets/icons';
import ConnectCard from '@/components/customs/Connect/ConnectCard';
import Heading from '@/components/customs/Typography/Heading';
import { Input } from '@/components/ui';
import { useToast } from '@/components/ui/use-toast';
import { googleService } from '@/dataServices/auth/google';
import getUserDetails from '@/dataServices/salina/getUserDetails';
import { toastLang } from '@/lib/lang/toastLang';
import { useAuthStore } from '@/zustand/stores/authStore';
import { SearchIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

const Connect = () => {
  const { toast } = useToast();
  const [searchTitle, setSearchTitle] = useState<string>('');

  const { user, setUser } = useAuthStore();

  const {
    getCalendarOauthUrl,
    getEmailUrl,
    linkCalendar,
    linkEmail,
    unlinkEmail,
    unlinkCalendar,
  } = googleService();

  const { data: userDetailsResponse, refetch } =
    getUserDetails().displayUserDetails();

  const userMemo = useMemo(
    () =>
      userDetailsResponse && userDetailsResponse.data
        ? userDetailsResponse.data
        : undefined,
    [userDetailsResponse],
  );

  const [searchParams, setSearchParams] = useSearchParams();

  const type = searchParams.get('type');
  const code = searchParams.get('code');

  const booleanArray = useMemo(
    () => [
      user.is_gmail_account_linked,
      user.is_google_calendar_account_linked,
    ],
    [user],
  );

  const integrations = useMemo(
    () => booleanArray.filter((bool) => bool).length,
    [booleanArray],
  );

  const handleConnectCalendar = async () => {
    try {
      const url = await getCalendarOauthUrl();
      window.location.replace(url);
    } catch (error) {
      console.error(error);
    }
  };

  const handleConnectEmail = async () => {
    try {
      const url = await getEmailUrl();
      window.location.replace(url);
    } catch (error) {
      console.error(error);
    }
  };

  const handleLinkCalendar = async () => {
    try {
      const response = await linkCalendar({ code: code as string });

      if (response) {
        setSearchParams((prevParams) => {
          prevParams.delete('type');
          prevParams.delete('code');
          prevParams.delete('scope');
          return prevParams;
        });
        refetch();
        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'Calendar linked successfully',
        });
      }
    } catch (error) {
      setSearchParams((prevParams) => {
        prevParams.delete('type');
        prevParams.delete('code');
        prevParams.delete('scope');
        return prevParams;
      });
      console.error(error);
    }
  };

  const handleLinkEmail = async () => {
    try {
      const response = await linkEmail({ code: code as string });

      if (response) {
        setSearchParams((prevParams) => {
          prevParams.delete('type');
          prevParams.delete('code');
          prevParams.delete('scope');
          return prevParams;
        });
        refetch();
        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'Calendar linked successfully',
        });
      }
    } catch (error) {
      setSearchParams((prevParams) => {
        prevParams.delete('type');
        prevParams.delete('code');
        prevParams.delete('scope');
        return prevParams;
      });
      console.error(error);
    }
  };

  const handleUnlinkEmail = async () => {
    try {
      await unlinkEmail();
      refetch();
    } catch (error) {
      console.error(error);
    }
  };

  const handleUnlinkCalendar = async () => {
    try {
      await unlinkCalendar();
      refetch();
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (type) {
      switch (type) {
        case 'calendar':
          handleLinkCalendar();
          break;
        case 'email':
          handleLinkEmail();
          break;
        default:
          break;
      }
    }
  }, [type]);

  useEffect(() => {
    if (userMemo) {
      setUser(userMemo);
    }
  }, [userMemo]);

  const APP_INTEGRATIONS = [
    {
      key: 'email',
      appName: 'Gmail',
      description: 'Read and draft emails on your behalf.',
      icon: <Gmail />,
      onClick: () => handleConnectEmail(),
      isConnected: user.is_gmail_account_linked,
      unlink: () => handleUnlinkEmail(),
    },
    {
      key: 'calendar',
      appName: 'Google Calendar',
      description:
        'Analyze your Google Calendar. View, add and edit your events.',
      icon: <GoogleCalendar />,
      onClick: () => handleConnectCalendar(),
      isConnected: user.is_google_calendar_account_linked,
      unlink: () => handleUnlinkCalendar(),
    },
  ];

  const filteredIntegrations = APP_INTEGRATIONS.filter((integration) =>
    integration.appName.toLowerCase().includes(searchTitle.toLowerCase()),
  );

  return (
    <div className="w-[calc(100vw-4rem)] scrollbar overflow-y-auto h-[94dvh] p-6 flex flex-col gap-4">
      <Heading className="font-semibold text-black" level={4}>
        Connect
      </Heading>
      <div className="flex items-start justify-between w-full gap-2">
        <div className="flex items-start justify-center gap-2">
          <div className="relative">
            <Input
              id="search-input-connect"
              type="search"
              placeholder="Search"
              className="pl-10 w-[25rem] mb-6 bg-white"
              onChange={(e) => setSearchTitle(e.target.value)}
            />
            <div className="absolute top-[30%] left-2 -translate-y-1/2">
              <SearchIcon className="w-5" color="gray" />
            </div>
          </div>
        </div>
        <div className="mt-2">
          <span className="font-medium text-sm ">
            {integrations} Integration{integrations > 1 ? 's' : ''}
          </span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {filteredIntegrations.map((item) => (
          <ConnectCard
            key={item.key}
            appName={item.appName}
            description={item.description}
            icon={item.icon}
            onClick={item.onClick}
            isConnected={item.isConnected}
            unlink={item.unlink}
          />
        ))}
      </div>
    </div>
  );
};

export default Connect;
