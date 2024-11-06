/* eslint-disable consistent-return */
import { useRandomNumberStore } from '@/zustand/actions/randomNumber';
import { useEffect } from 'react';
import { RandomLoaderFive } from './RandomLoaderFive';
import { RandomLoaderFour } from './RandomLoaderFour';
import { RandomLoaderOne } from './RandomLoaderOne';
import { RandomLoaderSeven } from './RandomLoaderSeven';
import { RandomLoaderSix } from './RandomLoaderSix';
import { RandomLoaderThree } from './RandomLoaderThree';
import { RandomLoaderTwo } from './RandomLoaderTwo';

export const RandomLoader = () => {
  const { randomNumber, generateRandomNumber } = useRandomNumberStore();

  useEffect(() => {
    generateRandomNumber();
  }, []);

  switch (randomNumber) {
    case 1:
      return <RandomLoaderOne />;
    case 2:
      return <RandomLoaderTwo />;
    case 3:
      return <RandomLoaderThree />;
    case 4:
      return <RandomLoaderFour />;
    case 5:
      return <RandomLoaderFive />;
    case 6:
      return <RandomLoaderSix />;
    case 7:
      return <RandomLoaderSeven />;
    default:
      return null;
  }
};
