// FIX: Removed self-import of 'GameWorld' and 'Quest' to resolve declaration conflicts.
export type GameWorld = 'Default' | 'Zen-Modus' | 'Arcade-Modus' | 'Boss-Mode' | 'Mutland' | 'Mindspace';

export interface Skills {
  [key: string]: number;
}

export interface PlayerStats {
  level: number;
  points: number;
  pointsToNextLevel: number;
  title: string;
  streak: number;
  lastSuccessDate: string | null;
  consecutiveFails: number;
  skills: Skills;
  activeWorld: GameWorld;
  startDate: string; // YYYY-MM-DD
  lastPlayedDate: string; // YYYY-MM-DD
}

export interface UserProfile {
  profession: string;
  hobbies: string;
  challenges: string;
  improvements: string;
  motivationType: 'Druck' | 'Freiheit' | 'Unentschlossen';
  taskPreference: 'Körperlich' | 'Mental' | 'Kreativ' | 'Gemischt';
  energySources: string;
}


export type QuestCategory = 'Klein' | 'Mittel' | 'Groß';

export interface Quest {
  id: string; // Unique identifier for the quest
  title: string;
  description: string;
  category: QuestCategory;
  skillRewards: Record<string, number>; 
  questType: 'Hauptquest' | 'Nebenquest';
  mainQuestTitle?: string;
  totalSteps?: number;
  currentStep?: number;
  timeLimitDays?: number; // Optional time limit for the quest
  creationDay: number; // The gameDay the quest was created on
  isBossQuest?: boolean; // Flag for boss levels
}

// --- Surprise Event Types ---
export type SurpriseEventType = 
  | 'BONUS_QUEST' 
  | 'CHALLENGE_MODUS' 
  | 'LOOTBOX' 
  | 'SPEZIALMODUS' 
  | 'EMOTIONALE_KARTE' 
  | 'MINI_GAME';

export interface SurpriseEvent {
  type: SurpriseEventType;
  title: string;
  description: string;
  // Definiert die Aktionen, die der Spieler ausführen kann
  actions: {
    acceptLabel: string;
    skipLabel: string;
  };
  // Optionale direkte Belohnungen für Events wie Lootbox oder Mini-Game
  reward?: {
    points?: number;
    skillXp?: Record<string, number>;
  };
  // Für BONUS_QUEST-Events
  bonusQuest?: Omit<Quest, 'id' | 'creationDay'>; // Bonus quests don't need IDs until accepted
}
// --- End Surprise Event Types ---


export interface NewQuestResponse {
  quest: Omit<Quest, 'id' | 'creationDay'> | null;
  surpriseEvent?: SurpriseEvent;
}

export interface QuestOutcomeResponse {
  newStats: PlayerStats;
  feedbackMessage: string;
  multiplierActivated?: boolean;
  skillXpGains: Record<string, number>;
  surpriseEvent?: SurpriseEvent;
  mainQuestCompleted?: boolean;
  unlockedWorld?: GameWorld;
}