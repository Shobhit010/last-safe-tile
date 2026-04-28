import { GameConfig } from './types';

export const CONFIG: GameConfig = {
  initialSize: 3,
  maxSize: 6,
  initialInterval: 2000,
  minInterval: 600,
  intervalReduction: 50,
  sizeIncreaseThreshold: 10, // Every 10 points grid might grow
};

export const SPRING_TRANSITION = {
  type: 'spring',
  stiffness: 400,
  damping: 25,
};
