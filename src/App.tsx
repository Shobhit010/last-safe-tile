import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameStatus, GameState } from './types';
import { CONFIG } from './constants';
import { Grid } from './components/Grid';
import { HUD } from './components/HUD';
import { Trophy, Play, RotateCcw, Zap } from 'lucide-react';

export default function App() {
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    highScore: parseInt(localStorage.getItem('last-safe-tile-high-score') || '0'),
    status: GameStatus.IDLE,
    gridSize: CONFIG.initialSize,
    safeTileIndex: -1,
    timeRemaining: CONFIG.initialInterval,
    streak: 0,
  });

  const [errorTileIndex, setErrorTileIndex] = useState<number | null>(null);
  const [showSuccessFlash, setShowSuccessFlash] = useState(false);
  const [intervalTime, setIntervalTime] = useState(CONFIG.initialInterval);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  const spawnSafeTile = useCallback((size: number) => {
    const totalTiles = size * size;
    let nextIndex;
    do {
      nextIndex = Math.floor(Math.random() * totalTiles);
    } while (nextIndex === gameState.safeTileIndex && totalTiles > 1);
    
    return nextIndex;
  }, [gameState.safeTileIndex]);

  const startGame = () => {
    const initialSize = CONFIG.initialSize;
    setGameState(prev => ({
      ...prev,
      score: 0,
      status: GameStatus.PLAYING,
      gridSize: initialSize,
      safeTileIndex: Math.floor(Math.random() * (initialSize * initialSize)),
      timeRemaining: CONFIG.initialInterval,
      streak: 0,
    }));
    setIntervalTime(CONFIG.initialInterval);
    startTimeRef.current = Date.now();
  };

  const gameOver = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    setGameState(prev => {
      const isNewHighScore = prev.score > prev.highScore;
      if (isNewHighScore) {
        localStorage.setItem('last-safe-tile-high-score', prev.score.toString());
      }
      return {
        ...prev,
        status: GameStatus.GAMEOVER,
        highScore: isNewHighScore ? prev.score : prev.highScore,
      };
    });
  };

  const handleTileTap = (index: number) => {
    if (gameState.status !== GameStatus.PLAYING) return;

    if (index === gameState.safeTileIndex) {
      // SUCCESS
      const nextScore = gameState.score + 1;
      const nextStreak = gameState.streak + 1;
      
      if (nextStreak % 5 === 0) {
        setShowSuccessFlash(true);
        setTimeout(() => setShowSuccessFlash(false), 150);
      }
      
      // Calculate next grid size
      let nextSize = gameState.gridSize;
      if (nextScore % CONFIG.sizeIncreaseThreshold === 0 && nextSize < CONFIG.maxSize) {
        nextSize += 1;
      }

      // Calculate next speed
      const nextInterval = Math.max(
        CONFIG.minInterval,
        CONFIG.initialInterval - Math.floor(nextScore / 5) * CONFIG.intervalReduction
      );

      setGameState(prev => ({
        ...prev,
        score: nextScore,
        streak: nextStreak,
        gridSize: nextSize,
        safeTileIndex: spawnSafeTile(nextSize),
        timeRemaining: nextInterval,
      }));
      
      setIntervalTime(nextInterval);
      startTimeRef.current = Date.now();
    } else {
      // ERROR
      setErrorTileIndex(index);
      setTimeout(() => setErrorTileIndex(null), 300);
      gameOver();
    }
  };

  // Game Loop for Time Depletion
  useEffect(() => {
    if (gameState.status === GameStatus.PLAYING) {
      timerRef.current = setInterval(() => {
        const elapsed = Date.now() - startTimeRef.current;
        const remaining = intervalTime - elapsed;

        if (remaining <= 0) {
          gameOver();
        } else {
          setGameState(prev => ({ ...prev, timeRemaining: remaining }));
        }
      }, 50);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState.status, intervalTime]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative select-none">
      <AnimatePresence mode="wait">
        {gameState.status === GameStatus.IDLE && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="text-center z-10 px-12"
          >
            <h1 className="text-xs font-mono tracking-[0.5em] text-[#00F2FF] uppercase opacity-80 mb-4">Project: Protocol</h1>
            <h2 className="text-8xl font-black italic tracking-tighter mb-8 leading-none">
              LAST SAFE TILE
            </h2>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={startGame}
              className="px-16 py-5 bg-neon-cyan text-black font-black uppercase tracking-widest rounded-full neon-glow-cyan flex items-center gap-4 mx-auto group text-lg"
            >
              <Play className="fill-black group-hover:scale-110 transition-transform" />
              Initialize
            </motion.button>

            <div className="mt-16 flex gap-12 justify-center opacity-30 grayscale hover:grayscale-0 transition-all">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 border border-white rounded-full flex items-center justify-center">
                  <div className="w-3 h-3 bg-white rounded-sm rotate-45"></div>
                </div>
                <span className="text-[10px] font-mono tracking-widest uppercase">System Readiness: 100%</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 border border-white rounded-full flex items-center justify-center overflow-hidden">
                   <div className="w-full h-1/2 bg-white self-start" />
                </div>
                <span className="text-[10px] font-mono tracking-widest uppercase">Adaptive patterns</span>
              </div>
            </div>
          </motion.div>
        )}

        {gameState.status === GameStatus.PLAYING && (
          <motion.div
            key="playing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full flex flex-col items-center max-w-5xl"
          >
            <HUD
              score={gameState.score}
              highScore={gameState.highScore}
              streak={gameState.streak}
              timeProgress={gameState.timeRemaining / intervalTime}
            />
            
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="relative w-full max-w-[600px] px-4"
            >
              <Grid
                size={gameState.gridSize}
                safeTileIndex={gameState.safeTileIndex}
                errorTileIndex={errorTileIndex}
                onTileTap={handleTileTap}
              />

              {/* Side Floating Tags */}
              <div className="hidden lg:flex absolute -right-32 top-1/2 -translate-y-1/2 flex-col gap-4">
                <div className="bg-zinc-900/80 border border-white/10 p-4 rounded-xl rotate-3 shadow-2xl backdrop-blur-sm">
                  <p className="text-[9px] uppercase tracking-tighter text-zinc-500 font-bold mb-1">Multiplier</p>
                  <p className="text-2xl font-black italic">x{(1 + gameState.streak * 0.1).toFixed(1)}</p>
                </div>
                <div className={`p-4 rounded-xl -rotate-3 transition-colors ${gameState.score > 20 ? 'bg-danger text-black shadow-[0_0_20px_rgba(255,46,77,0.3)]' : 'bg-white/5 border border-white/10 text-white/40'}`}>
                  <p className="text-[9px] uppercase tracking-tighter font-bold mb-1">Threat Level</p>
                  <p className="text-2xl font-black italic uppercase">{gameState.score > 40 ? 'Critical' : gameState.score > 20 ? 'Chaos' : 'Normal'}</p>
                </div>
              </div>
            </motion.div>

            <div className="mt-12 flex gap-8">
               <span className="text-[10px] tracking-[0.4em] font-medium text-white/40 uppercase">Find the glow. Trust the reflex.</span>
            </div>
          </motion.div>
        )}

        {gameState.status === GameStatus.GAMEOVER && (
          <motion.div
            key="gameover"
            initial={{ opacity: 0, x: [0, -20, 20, -20, 20, 0] }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="text-center z-10 flex flex-col items-center"
          >
            <div className="mb-8 p-10 rounded-full bg-danger/10 border border-danger/20 shadow-[0_0_50px_rgba(255,46,77,0.2)]">
              <Zap className="w-20 h-20 text-danger fill-danger/20" />
            </div>
            
            <h1 className="text-xs font-mono tracking-[0.4em] text-danger uppercase mb-4 font-bold">Connection Terminated</h1>
            <h2 className="text-7xl font-black italic text-white mb-2 leading-none">SYSTEM FAILURE</h2>
            <p className="text-white/40 uppercase tracking-[0.4em] text-[10px] mb-12">Protocol synchronization lost</p>

            <div className="grid grid-cols-2 gap-8 mb-12 w-full max-w-md">
              <div className="bg-zinc-900/50 backdrop-blur-md border border-white/10 p-8 rounded-3xl">
                <p className="text-[10px] text-zinc-500 uppercase font-mono tracking-widest mb-2 text-center">Score Delta</p>
                <p className="text-5xl font-black text-neon-cyan text-center tracking-tighter italic">{gameState.score}</p>
              </div>
              <div className="bg-zinc-900/50 backdrop-blur-md border border-white/10 p-8 rounded-3xl">
                <p className="text-[10px] text-zinc-500 uppercase font-mono tracking-widest mb-2 text-center">Efficiency HS</p>
                <div className="flex items-center justify-center gap-3">
                  <p className="text-5xl font-black text-neon-magenta tracking-tighter italic">{gameState.highScore}</p>
                </div>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={startGame}
              className="px-16 py-5 bg-white text-black font-black uppercase tracking-widest rounded-full flex items-center gap-4 group transition-all hover:bg-neon-cyan hover:neon-glow-cyan text-lg"
            >
              <RotateCcw className="group-hover:rotate-180 transition-transform duration-700" />
              Reboot Protocol
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success Flash Overlay */}
      <AnimatePresence>
        {showSuccessFlash && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.2 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-white pointer-events-none z-[100]"
          />
        )}
      </AnimatePresence>

      {/* Decorative Background Elements */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(to_right,#8882_1px,transparent_1px),linear-gradient(to_bottom,#8882_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-20" />
        
        {/* Glow particles */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{ duration: 10, repeat: Infinity }}
          className="absolute -top-1/4 -right-1/4 w-[80vw] h-[80vw] bg-neon-magenta/10 blur-[120px] rounded-full"
        />
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.1, 0.15, 0.1],
          }}
          transition={{ duration: 8, repeat: Infinity, delay: 1 }}
          className="absolute -bottom-1/4 -left-1/4 w-[70vw] h-[70vw] bg-neon-cyan/10 blur-[100px] rounded-full"
        />
      </div>
    </div>
  );
}
