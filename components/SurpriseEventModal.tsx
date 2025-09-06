import React from 'react';
import type { SurpriseEvent } from '../types';

interface SurpriseEventModalProps {
  event: SurpriseEvent;
  onAccept: () => void;
  onSkip: () => void;
}

const SurpriseEventModal: React.FC<SurpriseEventModalProps> = ({ event, onAccept, onSkip }) => {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="w-full max-w-md bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-2xl shadow-2xl border border-purple-500 text-center transform scale-100 animate-slide-up">
        <div className="mb-4">
          <span className="text-5xl animate-pulse">🎁</span>
        </div>
        <h3 className="font-orbitron text-2xl font-bold text-purple-400 mb-3">{event.title}</h3>
        <p className="text-slate-300 mb-6">{event.description}</p>
        
        {event.reward && (
           <div className="text-sm text-slate-400 mb-6 border-t border-b border-slate-700 py-3 space-y-2">
              <p className="font-semibold text-cyan-300">Belohnung:</p>
              <div className="flex justify-center items-center gap-4">
                {event.reward.points && <span><strong className="text-yellow-400">+{event.reward.points}</strong> Punkte</span>}
                {event.reward.skillXp && Object.entries(event.reward.skillXp).map(([skill, xp]) => (
                    <span key={skill}><strong className="text-green-400">+{xp}</strong> {skill} XP</span>
                ))}
              </div>
           </div>
        )}

        <div className="flex justify-center items-center space-x-4">
          <button
            onClick={onAccept}
            className="px-6 py-3 bg-green-600 text-white font-bold text-lg rounded-lg shadow-md hover:bg-green-500 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-opacity-75"
          >
            {event.actions.acceptLabel}
          </button>
          <button
            onClick={onSkip}
            className="px-6 py-3 bg-slate-600 text-white font-bold text-lg rounded-lg shadow-md hover:bg-slate-500 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-opacity-75"
          >
            {event.actions.skipLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SurpriseEventModal;