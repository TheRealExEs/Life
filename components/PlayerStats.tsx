import React from 'react';
import type { PlayerStats } from '../types';
import { GAME_WORLDS } from '../constants';

interface PlayerStatsProps {
  stats: PlayerStats;
  gameDay: number;
}

const StatIcon: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="w-8 h-8 flex items-center justify-center bg-slate-700 rounded-full mr-2">
    {children}
  </div>
);

const PlayerStatsComponent: React.FC<PlayerStatsProps> = ({ stats, gameDay }) => {
  const pointsPercentage = stats.pointsToNextLevel > 0 ? (stats.points / stats.pointsToNextLevel) * 100 : 0;
  const activeWorldInfo = GAME_WORLDS[stats.activeWorld];

  return (
    <div className="w-full max-w-2xl mx-auto bg-slate-800/50 backdrop-blur-sm p-4 sm:p-6 rounded-xl shadow-lg border border-slate-700 mb-8">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-2">
        <div className="flex items-center gap-3">
            <h2 className="font-orbitron text-2xl text-cyan-400 drop-shadow-[0_2px_2px_rgba(0,255,255,0.4)]">{stats.title}</h2>
             {activeWorldInfo && (
              <span className="text-xs font-semibold px-2 py-1 bg-purple-500/20 text-purple-300 rounded-full border border-purple-500" title={activeWorldInfo.description}>
                {activeWorldInfo.emoji} {activeWorldInfo.name}
              </span>
            )}
        </div>
        <div className="flex items-center mt-2 sm:mt-0">
          <div className="flex items-center mr-4">
             <StatIcon>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                </svg>
            </StatIcon>
            <span className="text-lg font-bold" title="Spieltag">Tag {gameDay}</span>
          </div>
          <div className="flex items-center mr-4">
            <StatIcon>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </StatIcon>
            <span className="text-xl font-bold">{stats.level}</span>
          </div>
          <div className="flex items-center">
            <StatIcon>
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-orange-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5 10a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z" clipRule="evenodd" />
                <path d="M3.105 11.259a1 1 0 11.44-1.944 11.16 11.16 0 002.396.43 1 1 0 11-.439 1.945 9.16 9.16 0 01-2.4-0.431zM15.46 8.23a1 1 0 11.439 1.945 9.16 9.16 0 01-2.4-.431 1 1 0 01.44-1.944 11.16 11.16 0 002.396.43zM4 5a1 1 0 100 2h.005a1 1 0 100-2H4z" />
              </svg>
            </StatIcon>
            <span className="text-xl font-bold">{stats.streak}x</span>
          </div>
        </div>
      </div>
      <div className="mb-6">
        <div className="flex justify-between items-center mb-1 text-sm font-semibold text-slate-300">
          <span>Punkte</span>
          <span>{stats.points} / {stats.pointsToNextLevel}</span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-4 shadow-inner">
          <div 
            className="bg-purple-600 h-4 rounded-full transition-all duration-500 ease-out" 
            style={{ width: `${pointsPercentage}%` }}
          ></div>
        </div>
      </div>
       <div className="border-t border-slate-700 pt-4">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3 text-center">Skills</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 text-center">
            {Object.entries(stats.skills).map(([skill, xp]) => (
              <div key={skill} className="bg-slate-700/50 p-2 rounded-lg">
                <div className="text-xs text-cyan-300 mb-1 truncate">{skill}</div>
                <div className="text-lg font-orbitron font-bold">{xp} <span className="text-sm text-slate-400">XP</span></div>
              </div>
            ))}
          </div>
        </div>
    </div>
  );
};

export default PlayerStatsComponent;