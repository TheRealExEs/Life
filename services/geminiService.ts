import { GoogleGenAI, Type } from "@google/genai";
import type { PlayerStats, UserProfile, Quest, NewQuestResponse, QuestOutcomeResponse, GameWorld } from '../types';

// The application requires the Gemini API key to be available in the execution 
// environment as `process.env.API_KEY`. A previous fallback mechanism for browser
// environments where this is not defined caused application startup failures. 
// This change enforces the environment requirement, ensuring the application
// fails predictably if not configured correctly, rather than failing silently.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });


// --- PROMPT ENGINEERING ---

const generateSystemInstruction = (profile: UserProfile, stats: PlayerStats): string => {
  return `Du bist der GameMaster für "LIFE", ein Gamification-System, das dem Spieler hilft, produktiver zu sein und seine Ziele zu erreichen.
Deine Aufgabe ist es, personalisierte Quests zu erstellen und das Spielgeschehen zu steuern. Sei kreativ, motivierend und ein bisschen geheimnisvoll.

Spielerprofil:
- Beruf: ${profile.profession || 'Nicht angegeben'}
- Hobbies: ${profile.hobbies || 'Nicht angegeben'}
- Aktuelle Herausforderungen: ${profile.challenges || 'Nicht angegeben'}
- Verbesserungsziele: ${profile.improvements || 'Nicht angegeben'}
- Motivation: ${profile.motivationType}
- Aufgabenpräferenz: ${profile.taskPreference}
- Energiequellen: ${profile.energySources || 'Nicht angegeben'}

Spieler-Status:
- Level: ${stats.level}
- Titel: ${stats.title}
- Aktive Welt: ${stats.activeWorld}
- Skills: ${JSON.stringify(stats.skills)}
- Streak: ${stats.streak} Tage in Folge erfolgreich.

Deine Antworten MÜSSEN IMMER im JSON-Format sein und dem angeforderten Schema entsprechen.
Sei unterstützend und positiv, aber fordere den Spieler auch heraus, seine Komfortzone zu verlassen, besonders in der 'Mutland'-Welt.
Passe die Quests an die aktive Welt an:
- Default: Ausgewogene Mischung.
- Zen-Modus: Fokus auf Achtsamkeit, Entspannung, Selbstreflexion.
- Arcade-Modus: Viele kleine, schnelle, einfache Aufgaben.
- Boss-Mode: Große, herausfordernde, produktive Aufgaben.
- Mutland: Aufgaben, die soziale Interaktion oder das Verlassen der Komfortzone erfordern.
- Mindspace: Kreative und introspektive Aufgaben.

Überraschungsereignisse (Surprise Events) sind selten und sollten nur ausgelöst werden, wenn es thematisch passt (z.B. nach einem großen Erfolg, bei einem hohen Streak oder um den Spieler nach Misserfolgen aufzumuntern). Wahrscheinlichkeit ca. 15-20%.
`;
};

// --- API SCHEMAS ---

const questSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Ein kurzer, motivierender Titel für die Quest." },
    description: { type: Type.STRING, description: "Eine detaillierte Beschreibung der Aufgabe, klar und umsetzbar." },
    category: { type: Type.STRING, enum: ['Klein', 'Mittel', 'Groß'], description: "Die Größe der Quest." },
    skillRewards: { 
      type: Type.OBJECT,
      description: "Ein Objekt, das die Skill-XP-Belohnungen enthält (z.B. {'Fokus': 10, 'Kreativität': 5}). Belohne 1-3 relevante Skills.",
      properties: {
        "Fokus": { type: Type.NUMBER },
        "Achtsamkeit": { type: Type.NUMBER },
        "Disziplin": { type: Type.NUMBER },
        "Soziale Energie": { type: Type.NUMBER },
        "Kreativität": { type: Type.NUMBER },
      }
    },
    questType: { type: Type.STRING, enum: ['Hauptquest', 'Nebenquest'], description: "Der Typ der Quest." },
    mainQuestTitle: { type: Type.STRING, description: "Titel der übergeordneten Hauptquest, falls es eine ist." },
    totalSteps: { type: Type.NUMBER, description: "Gesamtzahl der Schritte für die Hauptquest." },
    currentStep: { type: Type.NUMBER, description: "Aktueller Schritt in der Hauptquest." },
    timeLimitDays: { type: Type.NUMBER, description: "Optionales Zeitlimit in Tagen." },
    isBossQuest: { type: Type.BOOLEAN, description: "True, wenn dies eine besonders schwere 'Boss'-Quest ist (selten, z.B. bei Levelaufstieg)." },
  },
  required: ["title", "description", "category", "skillRewards", "questType"]
};

const surpriseEventSchema = {
    type: Type.OBJECT,
    description: "Ein optionales Überraschungsereignis, das zufällig ausgelöst werden kann.",
    properties: {
        type: { type: Type.STRING, enum: ['BONUS_QUEST', 'CHALLENGE_MODUS', 'LOOTBOX', 'SPEZIALMODUS', 'EMOTIONALE_KARTE', 'MINI_GAME'] },
        title: { type: Type.STRING },
        description: { type: Type.STRING },
        actions: {
            type: Type.OBJECT,
            properties: {
                acceptLabel: { type: Type.STRING },
                skipLabel: { type: Type.STRING }
            },
            required: ['acceptLabel', 'skipLabel']
        },
        reward: {
            type: Type.OBJECT,
            properties: {
                points: { type: Type.NUMBER },
                skillXp: { 
                    type: Type.OBJECT,
                    properties: {
                      "Fokus": { type: Type.NUMBER },
                      "Achtsamkeit": { type: Type.NUMBER },
                      "Disziplin": { type: Type.NUMBER },
                      "Soziale Energie": { type: Type.NUMBER },
                      "Kreativität": { type: Type.NUMBER },
                    }
                }
            }
        },
        bonusQuest: { ...questSchema }
    },
    required: ["type", "title", "description", "actions"]
};

// --- API FUNCTIONS ---

/**
 * Generates a new quest based on player's profile and stats.
 */
export const generateNewQuest = async (
  profile: UserProfile,
  stats: PlayerStats,
  existingQuests: Quest[],
  gameDay: number,
  questType: 'Hauptquest' | 'Nebenquest'
): Promise<NewQuestResponse> => {
  const systemInstruction = generateSystemInstruction(profile, stats);
  
  const questTypeInstruction = questType === 'Hauptquest' 
    ? `Generiere den ERSTEN SCHRITT einer neuen, mehrstufigen Hauptquest (insgesamt 3-5 Schritte). Gib der Hauptquest einen übergeordneten Titel ('mainQuestTitle'). Setze 'currentStep' auf 1 und 'totalSteps' auf einen Wert zwischen 3 und 5. Die Belohnungen (Punkte und Skill-XP) sollten signifikant sein, da dies ein großes Ziel ist. Die Kategorie sollte 'Mittel' oder 'Groß' sein.`
    : `Generiere eine einfache, einstufige Nebenquest. Sie sollte relativ schnell erledigt werden können und moderate Belohnungen geben. Die Kategorie sollte 'Klein' oder 'Mittel' sein.`;

  const prompt = `
Erstelle eine neue, passende Quest für den Spieler an Spieltag ${gameDay}.
Die Quest MUSS vom Typ "${questType}" sein.
${questTypeInstruction}

Die Quest soll auf das Profil, die aktuelle Welt "${stats.activeWorld}" und die Ziele des Spielers zugeschnitten sein.
Vermeide es, eine Quest zu erstellen, die den bereits existierenden Quests zu ähnlich ist.

Existierende Quests:
${existingQuests.length > 0 ? existingQuests.map(q => `- ${q.title} (${q.questType})`).join('\n') : 'Keine aktiven Quests.'}

Generiere jetzt eine neue ${questType}. Löse vielleicht auch ein Überraschungsereignis aus, wenn die Bedingungen passend erscheinen (z.B. der Spieler hat einen hohen Streak, braucht Motivation oder hat gerade ein Level-Up erreicht).
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            quest: questSchema,
            surpriseEvent: surpriseEventSchema,
          },
          required: ["quest"]
        }
      }
    });

    const jsonText = response.text.trim();
    const data = JSON.parse(jsonText) as NewQuestResponse;
    
    if (!data.quest || !data.quest.title) {
        throw new Error("Invalid quest data received from AI.");
    }
     // Ensure the AI respects the quest type
    if (data.quest) {
      data.quest.questType = questType;
    }

    return data;

  } catch (error) {
    console.error("Error generating new quest:", error);
    // Fallback response
    return {
      quest: {
        title: "Fehler des GameMasters",
        description: "Ich konnte keine Quest generieren. Versuche es später erneut oder überprüfe deine API-Einstellungen.",
        category: 'Klein',
        skillRewards: { "Disziplin": 1 },
        questType: questType,
      }
    };
  }
};


/**
 * Evaluates the outcome of a completed quest.
 */
export const evaluateQuestOutcome = async (
  profile: UserProfile,
  stats: PlayerStats,
  quest: Quest,
  success: boolean
): Promise<QuestOutcomeResponse> => {
  const systemInstruction = generateSystemInstruction(profile, stats);
  
  const pointMapping = {
      Klein: { success: 2, failure: -1 },
      Mittel: { success: 5, failure: -2 },
      Groß: { success: 10, failure: -3 },
  };

  let pointsChange = 0;
  if (success) {
      pointsChange = quest.isBossQuest ? 20 : pointMapping[quest.category].success;
  } else {
      pointsChange = quest.isBossQuest ? 0 : pointMapping[quest.category].failure;
  }

  const prompt = `
Der Spieler hat die folgende Quest abgeschlossen:
- Titel: "${quest.title}"
- Kategorie: ${quest.category}
- Ist Boss-Quest: ${!!quest.isBossQuest}
- Ergebnis: ${success ? 'ERFOLGREICH' : 'NICHT GESCHAFFT'}

Die aktuellen Spieler-Stats sind:
- Level: ${stats.level}
- Punkte: ${stats.points} / ${stats.pointsToNextLevel}

Für diese Quest beträgt die Punkteänderung: ${pointsChange}.

**BERECHNUNGSREGELN (BITTE GENAU BEFOLGEN):**

1.  **Punkte- und Level-Berechnung:**
    - Berechne die neuen Gesamtpunkte: \`neuePunkte = ${stats.points} + ${pointsChange}\`. Sorge dafür, dass Punkte nicht unter 0 fallen.
    - Implementiere die folgende Level-Up-Logik (kann mehrfach durchlaufen werden, wenn genügend Punkte vorhanden sind):
      - Initialisiere: \`punkte = neuePunkte\`, \`level = ${stats.level}\`, \`punkteFürNächstesLevel = ${stats.pointsToNextLevel}\`.
      - **WHILE** \`punkte >= punkteFürNächstesLevel\`:
        - \`punkte = punkte - punkteFürNächstesLevel\`  // Überschüssige Punkte berechnen.
        - \`level = level + 1\`                      // Level erhöhen.
        - \`punkteFürNächstesLevel = 20 + (level - 1) * 5\` // Benötigte Punkte für das NÄCHSTE Level anpassen.
      - Das Endergebnis sind die finalen Werte für \`points\`, \`level\`, und \`pointsToNextLevel\`.

2.  **Titel-Update:**
    - Wenn ein Level-Up stattgefunden hat (das neue Level ist höher als ${stats.level}), generiere einen neuen, passenderen Titel für das neue Level.
    - Wenn eine Boss-Quest erfolgreich war, gib dem Spieler einen besonders epischen Titel.
    - Ansonsten, behalte den alten Titel bei.

3.  **Andere Stats:**
    - Aktualisiere \`streak\`, \`lastSuccessDate\`, \`consecutiveFails\` passend zum \`${success ? 'Erfolg' : 'Misserfolg'}\`.
    - Bestimme die \`skillXpGains\` für diese Quest und addiere sie zu den Skills des Spielers, um die neuen Skill-Werte zu erhalten.

4.  **Feedback & Events:**
    - Schreibe eine motivierende Feedback-Nachricht, die den Erfolg/Misserfolg und eventuelle Level-Ups oder Titeländerungen widerspiegelt.
    - Wenn eine Boss-Quest erfolgreich war, überlege, ob eine neue \`unlockedWorld\` freigeschaltet wird.

Erstelle das finale JSON-Objekt mit den aktualisierten \`newStats\`, der \`feedbackMessage\` und den \`skillXpGains\`.
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            newStats: {
              type: Type.OBJECT,
              description: "Die aktualisierten Spieler-Stats nach der Quest.",
              properties: {
                 level: { type: Type.NUMBER },
                 points: { type: Type.NUMBER },
                 pointsToNextLevel: { type: Type.NUMBER },
                 title: { type: Type.STRING },
                 streak: { type: Type.NUMBER },
                 lastSuccessDate: { type: Type.STRING },
                 consecutiveFails: { type: Type.NUMBER },
                 skills: {
                    type: Type.OBJECT,
                    properties: {
                      "Fokus": { type: Type.NUMBER },
                      "Achtsamkeit": { type: Type.NUMBER },
                      "Disziplin": { type: Type.NUMBER },
                      "Soziale Energie": { type: Type.NUMBER },
                      "Kreativität": { type: Type.NUMBER },
                    }
                 },
                 activeWorld: { type: Type.STRING, enum: ['Default', 'Zen-Modus', 'Arcade-Modus', 'Boss-Mode', 'Mutland', 'Mindspace'] },
                 startDate: { type: Type.STRING },
                 lastPlayedDate: { type: Type.STRING }
              },
              required: ["level", "points", "pointsToNextLevel", "title", "streak", "consecutiveFails", "skills", "activeWorld", "startDate", "lastPlayedDate"]
            },
            feedbackMessage: { type: Type.STRING, description: "Eine motivierende und kontextbezogene Nachricht für den Spieler." },
            multiplierActivated: { type: Type.BOOLEAN },
            skillXpGains: {
              type: Type.OBJECT,
              description: "Die genauen Skill-XP, die der Spieler für diese Quest erhalten hat.",
              properties: {
                  "Fokus": { type: Type.NUMBER },
                  "Achtsamkeit": { type: Type.NUMBER },
                  "Disziplin": { type: Type.NUMBER },
                  "Soziale Energie": { type: Type.NUMBER },
                  "Kreativität": { type: Type.NUMBER },
              }
            },
            surpriseEvent: surpriseEventSchema,
            mainQuestCompleted: { type: Type.BOOLEAN, description: "True, wenn eine Hauptquest abgeschlossen wurde." },
            unlockedWorld: { type: Type.STRING, enum: ['Default', 'Zen-Modus', 'Arcade-Modus', 'Boss-Mode', 'Mutland', 'Mindspace'], description: "Die Welt, die eventuell freigeschaltet wurde." },
          },
          required: ["newStats", "feedbackMessage", "skillXpGains"]
        }
      }
    });
    
    const jsonText = response.text.trim();
    const data = JSON.parse(jsonText) as QuestOutcomeResponse;

    if (!data.newStats || !data.feedbackMessage) {
        throw new Error("Invalid outcome data received from AI.");
    }
    
    return data;

  } catch (error) {
    console.error("Error evaluating quest outcome:", error);
    // Fallback response on error
    return {
      // Return old stats with a simple point deduction on failure
      newStats: { ...stats, points: Math.max(0, stats.points - 1) }, 
      feedbackMessage: "Der GameMaster ist verwirrt. Ein Fehler ist aufgetreten. Deine Stats wurden nur minimal angepasst.",
      skillXpGains: {},
    };
  }
};


export const generateBossQuest = async (
  profile: UserProfile,
  stats: PlayerStats,
  gameDay: number
): Promise<NewQuestResponse> => {
    const systemInstruction = generateSystemInstruction(profile, stats);
    const prompt = `
Der Spieler hat einen wichtigen Meilenstein erreicht und benötigt eine "Boss-Quest" an Spieltag ${gameDay}.
Diese Quest muss eine große, bedeutungsvolle Herausforderung sein, die mehrere Fähigkeiten kombiniert und auf die langfristigen Ziele des Spielers (${profile.improvements}) einzahlt.
Sie sollte sich deutlich von normalen Quests abheben. Setze 'isBossQuest' auf true und 'category' auf 'Groß'.

Generiere jetzt eine epische Boss-Quest.
`;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            quest: questSchema
          },
           required: ["quest"]
        }
      }
    });

    const jsonText = response.text.trim();
    const data = JSON.parse(jsonText) as NewQuestResponse;
    
    if (!data.quest || !data.quest.title) {
        throw new Error("Invalid boss quest data received from AI.");
    }

    // Ensure boss quest properties are set
    data.quest.isBossQuest = true;
    data.quest.category = 'Groß';
    
    return data;
  } catch (error) {
    console.error("Error generating boss quest:", error);
    return {
       quest: {
        title: "Der ultimative Test (Fallback)",
        description: "Stelle dich deiner größten aktuellen Herausforderung. Der GameMaster konnte keine spezifische Quest generieren.",
        category: 'Groß',
        skillRewards: { "Disziplin": 10, "Fokus": 10 },
        questType: 'Hauptquest',
        isBossQuest: true,
      }
    };
  }
};