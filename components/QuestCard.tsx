import React from 'react';
import type { Quest } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface QuestCardProps {
  quest: Quest;
  onComplete: (questId: string, success: boolean) => void;
  isLoading: boolean;
  gameDay: number;
}

const pointMapping = {
  Klein: { success: 2, failure: 1 },
  Mittel: { success: 5, failure: 2 },
  Groß: { success: 10, failure: 3 },
};

const QuestCard: React.FC<QuestCardProps> = ({ quest, onComplete, isLoading, gameDay }) => {
  const points = pointMapping[quest.category];
  const isExpired = quest.timeLimitDays ? (gameDay - quest.creationDay) > quest.timeLimitDays : false;

  const cardBorderColor = quest.isBossQuest ? 'border-yellow-400' : 'border-slate-700';
  const cardBgColor = quest.isBossQuest ? 'bg-yellow-900/10' : 'bg-slate-800';

  if (isLoading) {
    return (
      <div className={`w-full mx-auto ${cardBgColor} p-6 rounded-xl shadow-lg border ${cardBorderColor} text-center flex justify-center items-center h-64`}>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className={`w-full mx-auto ${cardBgColor} p-4 sm:p-6 rounded-xl shadow-lg border ${cardBorderColor} text-center transition-all duration-300`}>
      
      {quest.questType === 'Hauptquest' && quest.mainQuestTitle && (
        <div className="mb-2 text-xs font-bold text-purple-300 tracking-wider">
          HAUPTQUEST: {quest.mainQuestTitle} (Schritt {quest.currentStep}/{quest.totalSteps})
        </div>
      )}

      {quest.isBossQuest && (
         <div className="mb-2 text-sm font-orbitron font-bold text-yellow-300 tracking-widest animate-pulse">
          🔥 BOSS-LEVEL 🔥
        </div>
      )}

      <div className="mb-3 flex justify-center items-center gap-x-2 flex-wrap">
         <span className={`inline-block text-xs font-semibold px-2 py-1 rounded-full uppercase tracking-wider mb-1 ${quest.questType === 'Hauptquest' ? 'bg-purple-900 text-purple-300' : 'bg-cyan-900 text-cyan-300'}`}>
           {quest.questType}
         </span>
         <span className="inline-block bg-slate-700 text-slate-300 text-xs font-semibold px-2 py-1 rounded-full uppercase tracking-wider mb-1">{quest.category}</span>
         {quest.timeLimitDays && !isExpired && (
           <span className="inline-block bg-orange-900 text-orange-300 text-xs font-semibold px-2 py-1 rounded-full uppercase tracking-wider mb-1">
             {quest.timeLimitDays - (gameDay - quest.creationDay)} Tag(e) übrig
           </span>
         )}
         {isExpired && (
            <span className="inline-block bg-red-900 text-red-300 text-xs font-semibold px-2 py-1 rounded-full uppercase tracking-wider mb-1">
             ZEIT ABGELAUFEN
           </span>
         )}
      </div>
      
      <h3 className="font-orbitron text-xl md:text-2xl font-bold text-purple-400 mb-2">{quest.title}</h3>
      <p className="text-slate-300 mb-4 text-sm md:text-base">{quest.description}</p>
      
      <div className="text-xs text-slate-400 mb-4 border-t border-b border-slate-700 py-2 space-y-1">
        <div>
           {Object.entries(quest.skillRewards).map(([skill, xp]) => (
              <span key={skill} className="inline-block bg-slate-600 text-cyan-300 text-xs font-semibold px-2 py-1 rounded-full mr-1 mb-1">
                +{xp} {skill}
              </span>
            ))}
        </div>
        <div>
          <span>Punkte: <strong className="text-green-400">+{points.success}</strong></span>
          <span className="mx-2">|</span>
          <span>Strafe: <strong className="text-red-400">-{points.failure}</strong></span>
        </div>
      </div>
      
      <div className="flex justify-center items-center space-x-3">
        <button
          onClick={() => onComplete(quest.id, true)}
          disabled={isLoading || isExpired}
          className="px-4 py-2 bg-green-600 text-white font-bold rounded-lg shadow-md hover:bg-green-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-opacity-75"
        >
          Erledigt ✅
        </button>
        <button
          onClick={() => onComplete(quest.id, false)}
          disabled={isLoading || isExpired}
          className="px-4 py-2 bg-red-600 text-white font-bold rounded-lg shadow-md hover:bg-red-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-opacity-75"
        >
          Nicht geschafft ❌
        </button>
      </div>
    </div>
  );
};

export default QuestCard;