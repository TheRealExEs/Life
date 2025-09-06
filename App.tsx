import React, { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

import PlayerStatsComponent from './components/PlayerStats';
import QuestList from './components/QuestList';
import LoadingSpinner from './components/LoadingSpinner';
import Notification from './components/Notification';
import WorldSelector from './components/WorldSelector';
import SurpriseEventModal from './components/SurpriseEventModal';
import ProfileModal from './components/ProfileModal';

import { generateNewQuest, evaluateQuestOutcome } from './services/geminiService';
import { INITIAL_PLAYER_STATS, INITIAL_USER_PROFILE, GAME_WORLDS } from './constants';
import type { PlayerStats, UserProfile, Quest, GameWorld, SurpriseEvent } from './types';

function App() {
  const [playerStats, setPlayerStats] = useState<PlayerStats | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [gameDay, setGameDay] = useState(1);

  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const [currentSurpriseEvent, setCurrentSurpriseEvent] = useState<SurpriseEvent | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);


  // --- Data Persistence ---
  const saveGameState = useCallback(() => {
    try {
      if (playerStats) localStorage.setItem('playerStats', JSON.stringify(playerStats));
      if (userProfile) localStorage.setItem('userProfile', JSON.stringify(userProfile));
      localStorage.setItem('quests', JSON.stringify(quests)); // quests can be an empty array
      setNotification("Spielstand gespeichert!");
    } catch (error) {
      console.error("Failed to save game state:", error);
      setNotification("Fehler beim Speichern!");
    }
  }, [playerStats, userProfile, quests]);

  const loadGameState = useCallback(() => {
    try {
      const savedStats = localStorage.getItem('playerStats');
      const savedProfile = localStorage.getItem('userProfile');
      const savedQuests = localStorage.getItem('quests');

      const today = new Date().toISOString().split('T')[0];

      let stats: PlayerStats;
      if (savedStats) {
        stats = JSON.parse(savedStats);
        if (!stats.startDate) stats.startDate = today;
        stats.lastPlayedDate = today; // Always update last played date
      } else {
        // First time setup
        stats = { ...INITIAL_PLAYER_STATS, startDate: today, lastPlayedDate: today };
      }
      setPlayerStats(stats);
      
      setUserProfile(savedProfile ? JSON.parse(savedProfile) : INITIAL_USER_PROFILE);
      setQuests(savedQuests ? JSON.parse(savedQuests) : []);

      // Calculate game day
      const startDate = new Date(stats.startDate);
      const currentDate = new Date();
      const diffTime = Math.abs(currentDate.getTime() - startDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      setGameDay(diffDays > 0 ? diffDays : 1);
        
    } catch (error) {
      console.error("Failed to load game state from localStorage", error);
      // Fallback to initial state
       const today = new Date().toISOString().split('T')[0];
       setPlayerStats({ ...INITIAL_PLAYER_STATS, startDate: today, lastPlayedDate: today });
       setUserProfile(INITIAL_USER_PROFILE);
       setQuests([]);
    } finally {
      setIsInitializing(false);
    }
  }, []);

  useEffect(() => {
    loadGameState();
  }, [loadGameState]);

  // Autosave on changes
  useEffect(() => {
    if (!isInitializing) {
      if (playerStats) localStorage.setItem('playerStats', JSON.stringify(playerStats));
      if (userProfile) localStorage.setItem('userProfile', JSON.stringify(userProfile));
      localStorage.setItem('quests', JSON.stringify(quests));
    }
  }, [playerStats, userProfile, quests, isInitializing]);

  // --- Core Game Logic ---

  const handleNewQuest = async (questType: 'Hauptquest' | 'Nebenquest') => {
    if (!playerStats || !userProfile) return;
    setIsLoading(true);
    try {
      const response = await generateNewQuest(userProfile, playerStats, quests, gameDay, questType);
      if (response.quest) {
        const newQuest: Quest = {
          ...response.quest,
          id: uuidv4(),
          creationDay: gameDay,
        };
        setQuests(prev => [...prev, newQuest]);
        setNotification(`Neue ${questType} erhalten!`);
      }
      if (response.surpriseEvent) {
        setCurrentSurpriseEvent(response.surpriseEvent);
      }
    } catch (error) {
      console.error(error);
      setNotification("Fehler: Quest konnte nicht generiert werden.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteQuest = async (questId: string, success: boolean) => {
    if (!playerStats || !userProfile) return;
    const quest = quests.find(q => q.id === questId);
    if (!quest) return;

    setIsLoading(true);
    try {
      const response = await evaluateQuestOutcome(userProfile, playerStats, quest, success);
      
      setPlayerStats(response.newStats);
      setQuests(prev => prev.filter(q => q.id !== questId));
      setNotification(response.feedbackMessage);

      if (response.surpriseEvent) {
        setCurrentSurpriseEvent(response.surpriseEvent);
      }
      if (response.unlockedWorld) {
         setTimeout(() => setNotification(`Neue Welt freigeschaltet: ${response.unlockedWorld}!`), 4500);
      }
       if (response.mainQuestCompleted) {
        setTimeout(() => setNotification(`Hauptquest abgeschlossen! Großartige Arbeit!`), 4500);
      }
    } catch (error) {
      console.error(error);
      setNotification("Fehler: Quest-Ergebnis konnte nicht verarbeitet werden.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectWorld = (world: GameWorld) => {
    if (playerStats) {
      setPlayerStats({ ...playerStats, activeWorld: world });
      setNotification(`Welt gewechselt zu: ${GAME_WORLDS[world].name}`);
    }
  };

  // --- Surprise Event Handling ---
  const handleAcceptSurprise = () => {
    if (!currentSurpriseEvent) return;

    const { type, bonusQuest, reward } = currentSurpriseEvent;
    let message = "Event akzeptiert!";

    if (type === 'BONUS_QUEST' && bonusQuest) {
       const newQuest: Quest = {
          ...bonusQuest,
          id: uuidv4(),
          creationDay: gameDay,
        };
       setQuests(prev => [...prev, newQuest]);
       message = "Bonus-Quest zum Log hinzugefügt!";
    }
    
    if (reward && playerStats) {
      const newStats = {...playerStats};
      if (reward.points) newStats.points += reward.points;
      if (reward.skillXp) {
        for(const [skill, xp] of Object.entries(reward.skillXp)) {
          if (xp) newStats.skills[skill] = (newStats.skills[skill] || 0) + xp;
        }
      }
      setPlayerStats(newStats);
      message = "Belohnung erhalten!";
    }

    setNotification(message);
    setCurrentSurpriseEvent(null);
  };

  const handleSkipSurprise = () => {
    setNotification("Event übersprungen.");
    setCurrentSurpriseEvent(null);
  };

  // --- Profile Handling ---
  const handleSaveProfile = (profile: UserProfile) => {
    setUserProfile(profile);
    setIsProfileModalOpen(false);
    setNotification("Profil erfolgreich gespeichert!");
  };

  if (isInitializing || !playerStats || !userProfile) {
    return (
      <div className="w-full min-h-screen flex justify-center items-center bg-slate-900">
        <LoadingSpinner />
      </div>
    );
  }
  
  const mainQuestsCount = quests.filter(q => q.questType === 'Hauptquest').length;
  const sideQuestsCount = quests.filter(q => q.questType === 'Nebenquest').length;

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen font-sans">
      <header className="relative text-center p-4 sm:p-6 bg-gradient-to-b from-slate-900 to-transparent">
        <h1 className="font-orbitron text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400 drop-shadow-[0_2px_4px_rgba(192,132,252,0.5)]">
          LIFE
        </h1>
        <div className="absolute top-4 right-4 flex items-center gap-2">
            <button 
                onClick={saveGameState} 
                title="Spielstand speichern" 
                className="p-2 rounded-full bg-slate-700/50 hover:bg-slate-600 text-purple-300 transition-colors"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
            </button>
            <button 
                onClick={() => setIsProfileModalOpen(true)} 
                title="Profil bearbeiten"
                className="p-2 rounded-full bg-slate-700/50 hover:bg-slate-600 text-purple-300 transition-colors"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            </button>
        </div>
      </header>
      
      <main className="container mx-auto p-4 max-w-4xl space-y-8">
        <PlayerStatsComponent stats={playerStats} gameDay={gameDay} />
        
        <section>
          <WorldSelector 
            worlds={GAME_WORLDS} 
            activeWorld={playerStats.activeWorld} 
            onSelectWorld={handleSelectWorld} 
          />
        </section>

        <section className="bg-slate-800/50 p-4 rounded-xl shadow-lg border border-slate-700">
          <h2 className="font-orbitron text-xl text-center text-cyan-300 mb-4">Neue Quest anfordern</h2>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => handleNewQuest('Hauptquest')}
              disabled={isLoading || mainQuestsCount >= 2}
              className="px-5 py-2 bg-purple-600 text-white font-bold rounded-lg shadow-md hover:bg-purple-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
            >
              Hauptquest ({mainQuestsCount}/2)
            </button>
            <button
              onClick={() => handleNewQuest('Nebenquest')}
              disabled={isLoading || sideQuestsCount >= 5}
              className="px-5 py-2 bg-cyan-600 text-white font-bold rounded-lg shadow-md hover:bg-cyan-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
            >
              Nebenquest ({sideQuestsCount}/5)
            </button>
          </div>
        </section>

        <section>
           <QuestList 
            quests={quests} 
            onCompleteQuest={handleCompleteQuest}
            isLoading={isLoading}
            gameDay={gameDay}
          />
        </section>
      </main>

      <Notification message={notification} onClose={() => setNotification(null)} />

      {currentSurpriseEvent && (
        <SurpriseEventModal 
          event={currentSurpriseEvent}
          onAccept={handleAcceptSurprise}
          onSkip={handleSkipSurprise}
        />
      )}

      {isProfileModalOpen && userProfile && (
        <ProfileModal 
          initialProfile={userProfile}
          onSave={handleSaveProfile}
          onClose={() => setIsProfileModalOpen(false)}
        />
      )}
    </div>
  );
}

export default App;