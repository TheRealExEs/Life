import type { PlayerStats, GameWorld, UserProfile } from './types';

export const INITIAL_PLAYER_STATS: PlayerStats = {
  level: 1,
  points: 0,
  pointsToNextLevel: 20,
  title: "Neuling",
  streak: 0,
  lastSuccessDate: null,
  consecutiveFails: 0,
  skills: {
    "Fokus": 0,
    "Achtsamkeit": 0,
    "Disziplin": 0,
    "Soziale Energie": 0,
    "Kreativität": 0,
  },
  activeWorld: 'Default',
  startDate: '', // Will be set on first load
  lastPlayedDate: '', // Will be set on first load
};

export const INITIAL_USER_PROFILE: UserProfile = {
  profession: '',
  hobbies: '',
  challenges: '',
  improvements: '',
  motivationType: 'Unentschlossen',
  taskPreference: 'Gemischt',
  energySources: '',
};

export const PROFILE_QUESTIONS = {
  profession: "Was machst du zurzeit beruflich (Job, Studium, Ausbildung, Arbeitssuche etc.)?",
  hobbies: "Was machst du in deiner Freizeit am liebsten?",
  challenges: "Was sind aktuell deine größten Herausforderungen?",
  improvements: "Was würdest du gerne verbessern oder verändern?",
  motivationType: "Was motiviert dich mehr: Druck oder Freiheit?",
  taskPreference: "Magst du eher körperliche, mentale oder kreative Aufgaben?",
  energySources: "Was gibt dir Energie im Alltag?",
};


export const GAME_WORLDS: Record<GameWorld, { name: string; description: string; emoji: string; }> = {
  'Default': {
    name: "Die Balance",
    description: "Eine ausgewogene Mischung aus allen Herausforderungen.",
    emoji: "🌌"
  },
  'Zen-Modus': {
    name: "Zen-Modus",
    description: "Fokus auf Entschleunigung, Achtsamkeit und innere Ruhe.",
    emoji: "🧘"
  },
  'Arcade-Modus': {
    name: "Arcade-Modus",
    description: "Viele kleine, schnelle Aufgaben für schnelle Erfolge.",
    emoji: "🕹️"
  },
  'Boss-Mode': {
    name: "Boss-Mode",
    description: "Große, produktive Aufgaben, die vollen Fokus erfordern.",
    emoji: "💼"
  },
  'Mutland': {
    name: "Mutland",
    description: "Verlasse deine Komfortzone mit realweltlichen Challenges.",
    emoji: "🔥"
  },
  'Mindspace': {
    name: "Mindspace",
    description: "Kreative Quests und Aufgaben zur Selbstreflexion.",
    emoji: "🧠"
  }
};