import { useSearchParams } from 'react-router-dom';
import Logo from '@/assets/New Salina Favicon.svg';

type Props = {
  name: string;
  message: string;
  avatarUrl: string;
};

const UserChat = ({ message, name, avatarUrl }: Props) => {
  const [searchParams] = useSearchParams();

  const themeColor = searchParams.get('themeColor');

  return (
    <div className="space-y-[.5rem]">
      <div className="flex items-center justify-end gap-4">
        <p>{name || 'salina'}</p>
        <div className="rounded-full bg-red-500/0 w-[2rem] overflow-hidden">
          <img
            src={avatarUrl || Logo}
            alt=""
            className="aspect-square w-full object-cover"
          />
        </div>
      </div>
      <div>
        <p
          className="text-white break-words rounded-md px-2 py-2 w-fit max-w-[90%] ml-auto"
          style={{ backgroundColor: themeColor! || '#27286D' }}
        >
          {message}
        </p>
      </div>
    </div>
  );
};

export default UserChat;
