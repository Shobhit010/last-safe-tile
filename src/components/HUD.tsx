import { motion } from 'motion/react';

interface HUDProps {
  score: number;
  highScore: number;
  streak: number;
  timeProgress: number; // 0 to 1
}

export const HUD = ({ score, highScore, streak, timeProgress }: HUDProps) => {
  return (
    <div className="flex flex-col gap-8 w-full max-w-[800px] mx-auto px-12 mt-12 mb-8 relative z-10">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-xs font-mono tracking-[0.5em] text-[#00F2FF] uppercase opacity-80 mb-2">Project: Protocol</h1>
          <h2 className="text-6xl font-black italic tracking-tighter leading-none neon-text-cyan">{score}</h2>
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-2">Safety Records / HS: {highScore}</p>
        </div>
        
        <div className="flex gap-16">
          <div className="text-right">
            <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Efficiency</p>
            <p className="text-4xl font-bold font-mono text-white">
              {streak > 0 ? (Math.min(100, 90 + (streak * 0.5))).toFixed(1) : "0.0"}%
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Active Streak</p>
            <p className="text-4xl font-bold font-mono text-neon-cyan">{streak}</p>
          </div>
        </div>
      </div>

      {/* Top Protocol Bar Progress */}
      <div className="fixed top-0 left-0 w-full h-1 bg-zinc-900 z-50">
        <motion.div
          animate={{ width: `${timeProgress * 100}%` }}
          transition={{ duration: 0.1, ease: 'linear' }}
          className={`h-full shadow-[0_0_15px_#00F2FF] ${timeProgress < 0.3 ? 'bg-danger shadow-[0_0_15px_#FF2E4D]' : 'bg-neon-cyan'}`}
        />
      </div>
    </div>
  );
};
