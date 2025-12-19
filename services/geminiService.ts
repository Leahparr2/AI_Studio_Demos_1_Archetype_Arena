
import { GoogleGenAI, Type } from "@google/genai";
import { Character, EnvironmentType, Traits } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const extractCharacters = async (bookTitle: string): Promise<Character[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Extract the main 3 characters from the public domain book "${bookTitle}". For each character, identify their archetype, MBTI-like personality type, and score them 0-100 on the Big Five traits. Provide a brief description.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            archetype: { type: Type.STRING },
            personalityType: { type: Type.STRING },
            traits: {
              type: Type.OBJECT,
              properties: {
                agreeableness: { type: Type.NUMBER },
                openness: { type: Type.NUMBER },
                conscientiousness: { type: Type.NUMBER },
                extraversion: { type: Type.NUMBER },
                neuroticism: { type: Type.NUMBER },
              },
              required: ["agreeableness", "openness", "conscientiousness", "extraversion", "neuroticism"]
            },
            description: { type: Type.STRING },
            color: { type: Type.STRING, description: "A hex color code that fits their personality" }
          },
          required: ["name", "archetype", "personalityType", "traits", "description", "color"]
        }
      }
    }
  });

  const raw = JSON.parse(response.text || '[]');
  return raw.map((char: any, idx: number) => ({
    ...char,
    id: `${bookTitle}-${idx}-${Date.now()}`,
    bookTitle
  }));
};

export const simulateInteraction = async (
  characters: Character[],
  environment: EnvironmentType,
  previousContext: string = ""
) => {
  const charContext = characters.map(c => 
    `${c.name} (${c.archetype}, Traits: ${JSON.stringify(c.traits)})`
  ).join(", ");

  const prompt = `
    Scenario: ${charContext} are currently in a ${environment}.
    Previous Context: ${previousContext}
    
    Describe their immediate interaction (2-3 sentences). 
    Then, explain how the environment affects them specifically (e.g., a high-neuroticism character might panic in the Void).
    Finally, provide numerical adjustments to their traits based on this event.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          impacts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                characterName: { type: Type.STRING },
                traitChanges: {
                  type: Type.OBJECT,
                  properties: {
                    agreeableness: { type: Type.NUMBER },
                    openness: { type: Type.NUMBER },
                    conscientiousness: { type: Type.NUMBER },
                    extraversion: { type: Type.NUMBER },
                    neuroticism: { type: Type.NUMBER },
                  }
                },
                affinityShift: { type: Type.NUMBER, description: "Relationship change from -10 to 10" }
              }
            }
          }
        }
      }
    }
  });

  return JSON.parse(response.text || '{}');
};
