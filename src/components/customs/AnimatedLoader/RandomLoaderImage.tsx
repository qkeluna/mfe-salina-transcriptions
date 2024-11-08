/* eslint-disable consistent-return */
import { useRandomNumberStore } from '@/zustand/actions/randomNumber';
import { useEffect } from 'react';
import { BarLoaderOne } from './BarLoaderOne';
import { BarLoaderTwo } from './BarLoaderTwo';
import { DotsWithBarOne } from './DotsWithBarOne';
import { DotsWithBarThree } from './DotsWithBarThree';
import { SixDotsLoader } from './SixDotsLoader';

export const RandomLoaderImage = () => {
  const { randomNumber, generateRandomNumber } = useRandomNumberStore();

  useEffect(() => {
    generateRandomNumber();
  }, []);

  switch (randomNumber) {
    case 1:
      return <DotsWithBarOne />;
    case 2:
      return <SixDotsLoader />;
    case 3:
      return <DotsWithBarThree />;
    case 4:
      return <BarLoaderOne />;
    case 5:
      return <BarLoaderTwo />;
    default:
      return <BarLoaderTwo />;
  }
};
