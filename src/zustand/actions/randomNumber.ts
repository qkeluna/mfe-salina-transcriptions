/* eslint-disable consistent-return */
import { create } from 'zustand';

export interface StoreState {
  previousNumber?: number;
  randomNumber?: number;
  generateRandomNumber: () => void;
}

export const useRandomNumberStore = create<StoreState>()((set, get) => {
  return {
    previousNumber: 0,
    randomNumber: 0,
    generateRandomNumber: () => {
      const newRandomNumber = Math.floor(Math.random() * 7) + 1;

      if (newRandomNumber === get().previousNumber) {
        // If the new number is the same as the previous one, recursively call the function again
        return get().generateRandomNumber();
      }
      return set({
        randomNumber: newRandomNumber,
        previousNumber: newRandomNumber,
      });
    },
  };
});
