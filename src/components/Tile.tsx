import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SPRING_TRANSITION } from '../constants';

export interface TileProps {
  id: number;
  isSafe: boolean;
  isDanger: boolean; // For flashing red on error
  onTap: (id: number) => void;
}

export const Tile: React.FC<TileProps> = ({ id, isSafe, isDanger, onTap }) => {
  return (
    <motion.button
      layout
      transition={SPRING_TRANSITION}
      onClick={() => onTap(id)}
      className={`
        relative aspect-square rounded-xl cursor-pointer overflow-hidden
        ${isSafe ? 'bg-neon-cyan neon-glow-cyan border-neon-cyan' : 'bg-white/5 border-white/10'}
        ${isDanger ? 'bg-danger neon-glow-red border-danger/50' : ''}
        border flex items-center justify-center transition-all duration-200
        z-0
      `}
      whileHover={{ scale: 0.98 }}
      whileTap={{ scale: 0.94 }}
    >
      <AnimatePresence>
        {isSafe ? (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.2, opacity: 0 }}
            className="flex flex-col items-center justify-center relative w-full h-full"
          >
            <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.2)_50%,transparent_75%)] bg-[length:250%_250%] animate-shimmer" />
            <span className="text-black font-black text-xl italic relative z-10">SAFE</span>
            <div className="absolute bottom-1 right-2 text-black font-mono text-[9px] font-bold opacity-40">
              {id < 10 ? `0${id}` : id}
            </div>
          </motion.div>
        ) : (
          <motion.span className="text-zinc-800 font-mono text-[10px] italic">
            {id < 10 ? `0${id}` : id}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
};
