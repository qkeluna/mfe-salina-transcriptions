/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable consistent-return */
import { useChatStore } from '@/zustand/stores/chatStore';
import { Icon } from '@iconify/react';
import { useEffect, useState } from 'react';

interface Props {
  message: React.ReactNode;
  createdDate: string;
  duration: number;
}

const ExpiringMessage = ({ message, createdDate, duration }: Props) => {
  const { isImageExpired, setIsImageExpired } = useChatStore([
    'isImageExpired',
    'setIsImageExpired',
  ]);

  const [remainingTime, setRemainingTime] = useState(0);

  useEffect(() => {
    const initialDate = new Date(createdDate!);
    const startDate = new Date(initialDate.getTime() + 8 * 60 * 60 * 1000); // Add 8 hours
    const endDate = new Date(startDate.getTime() + duration);

    const updateRemainingTime = () => {
      const now = new Date();
      const timeLeft = endDate.getTime() - now.getTime();

      if (timeLeft <= 0) {
        setIsImageExpired(true);
        clearInterval(countdownInterval);
      } else {
        setRemainingTime(timeLeft);
      }
    };

    const countdownInterval = setInterval(updateRemainingTime, 1000);

    // Cleanup the interval if the component is unmounted
    return () => clearInterval(countdownInterval);
  }, [duration, createdDate]);

  const formatRemainingTime = (milliseconds: number) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    let formattedTime = '';
    if (hours > 0) {
      formattedTime += `${hours.toString().padStart(2, '0')}:`;
    }
    if (minutes > 0 || formattedTime !== '') {
      formattedTime += `${minutes.toString().padStart(2, '0')}:`;
    }
    formattedTime += `${seconds.toString().padStart(2, '0')}`;

    return formattedTime;
  };

  return (
    <div className="text-text-paragraph">
      {!isImageExpired && (
        <p className="text-left text-xs my-2 flex items-center gap-1">
          <Icon icon="noto:bell" className="text-text-paragraph" /> {message}{' '}
          {formatRemainingTime(remainingTime)}
        </p>
      )}

      {(isImageExpired || !remainingTime) && (
        <p className="text-left text-xs my-2 opacity-40">Image expired</p>
      )}
    </div>
  );
};

export default ExpiringMessage;
