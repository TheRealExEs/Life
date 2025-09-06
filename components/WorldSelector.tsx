import React from 'react';
import type { GameWorld } from '../types';
import { GAME_WORLDS } from '../constants';

interface WorldSelectorProps {
  worlds: typeof GAME_WORLDS;
  activeWorld: GameWorld;
  onSelectWorld: (world: GameWorld) => void;
}

const WorldSelector: React.FC<WorldSelectorProps> = ({ worlds, activeWorld, onSelectWorld }) => {
  return (
    <div className="w-full bg-slate-800/50 backdrop-blur-sm p-4 rounded-xl shadow-lg border border-slate-700">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 text-center">
        Wähle deine Welt
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {(Object.keys(worlds) as GameWorld[]).map((worldKey) => {
          const world = worlds[worldKey];
          const isActive = worldKey === activeWorld;
          return (
            <button
              key={worldKey}
              onClick={() => onSelectWorld(worldKey)}
              className={`p-3 rounded-lg text-left transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-opacity-75 ${
                isActive
                  ? 'bg-purple-600 border border-purple-400 shadow-lg scale-105'
                  : 'bg-slate-700 hover:bg-slate-600 border border-transparent'
              }`}
              title={world.description}
            >
              <div className="flex items-center">
                <span className="text-xl mr-2">{world.emoji}</span>
                <div>
                  <div className={`font-bold text-sm ${isActive ? 'text-white' : 'text-slate-200'}`}>
                    {world.name}
                  </div>
                   <p className={`text-xs ${isActive ? 'text-purple-200' : 'text-slate-400'} hidden sm:block`}>
                    {world.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default WorldSelector;
