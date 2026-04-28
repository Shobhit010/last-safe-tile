import { motion } from 'motion/react';
import { Tile } from './Tile';

interface GridProps {
  size: number;
  safeTileIndex: number;
  errorTileIndex: number | null;
  onTileTap: (index: number) => void;
}

export const Grid = ({ size, safeTileIndex, errorTileIndex, onTileTap }: GridProps) => {
  const totalTiles = size * size;
  const tiles = Array.from({ length: totalTiles }, (_, i) => i);

  return (
      <div 
        className="grid gap-4 w-full p-8 bg-zinc-900/20 backdrop-blur-md rounded-3xl border border-white/5"
        style={{
          gridTemplateColumns: `repeat(${size}, 1fr)`,
        }}
      >
        {tiles.map((idx) => (
          <Tile
            key={idx}
            id={idx}
            isSafe={idx === safeTileIndex}
            isDanger={idx === errorTileIndex}
            onTap={onTileTap}
          />
        ))}
      </div>
  );
};
