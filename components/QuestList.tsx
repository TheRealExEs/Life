import React from 'react';
import type { Quest } from '../types';
import QuestCard from './QuestCard';
import LoadingSpinner from './LoadingSpinner';

interface QuestListProps {
  quests: Quest[];
  onCompleteQuest: (questId: string, success: boolean) => void;
  isLoading: boolean;
  gameDay: number;
}

const QuestList: React.FC<QuestListProps> = ({ quests, onCompleteQuest, isLoading, gameDay }) => {
  const mainQuests = quests.filter(q => q.questType === 'Hauptquest');
  const sideQuests = quests.filter(q => q.questType === 'Nebenquest');

  return (
    <div className="w-full max-w-2xl mx-auto">
      {isLoading && quests.length === 0 ? (
        <div className="bg-slate-800/50 p-6 rounded-xl shadow-lg border border-slate-700 text-center">
          <p className="mb-4 text-slate-300">Der GameMaster schmiedet eine neue Herausforderung für dich...</p>
          <LoadingSpinner />
        </div>
      ) : quests.length > 0 ? (
        <div className="space-y-8">
          {mainQuests.length > 0 && (
            <section>
              <h2 className="font-orbitron text-2xl text-center text-purple-300 mb-4 drop-shadow-[0_2px_2px_rgba(192,132,252,0.4)]">
                Hauptquests
              </h2>
              <div className="space-y-4">
                {mainQuests.map((quest) => (
                  <QuestCard
                    key={quest.id}
                    quest={quest}
                    onComplete={onCompleteQuest}
                    isLoading={isLoading}
                    gameDay={gameDay}
                  />
                ))}
              </div>
            </section>
          )}

          {sideQuests.length > 0 && (
            <section>
              <h2 className="font-orbitron text-2xl text-center text-cyan-300 mb-4 drop-shadow-[0_2px_2px_rgba(10,200,200,0.4)]">
                Nebenquests
              </h2>
              <div className="space-y-4">
                {sideQuests.map((quest) => (
                  <QuestCard
                    key={quest.id}
                    quest={quest}
                    onComplete={onCompleteQuest}
                    isLoading={isLoading}
                    gameDay={gameDay}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="bg-slate-800/50 p-8 rounded-xl shadow-lg border border-slate-700 text-center">
          <h3 className="text-xl font-bold text-slate-200 mb-2">Dein Questlog ist leer!</h3>
          <p className="text-slate-400 mb-6">Fordere oben eine neue Haupt- oder Nebenquest an, um deine Reise zu beginnen.</p>
        </div>
      )}
    </div>
  );
};

export default QuestList;
