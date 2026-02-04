export interface Character {
  id: string;
  name: string;
  description: string; // The visual prompt part (e.g., "A young boy with messy red hair, wearing a blue hoodie")
  originalReference?: string; // Text from story
}

export interface Scene {
  id: string;
  number: number;
  description: string; // The action in the scene
  dialogue?: string; // Dialogue in this scene if any
  charactersInvolved: string[]; // IDs of characters in this scene
  imageStatus: 'pending' | 'generating' | 'completed' | 'failed';
  imageUrl?: string;
  videoStatus?: 'idle' | 'generating' | 'completed' | 'failed';
  videoUrl?: string;
  promptUsed?: string;
}

export interface StoryAnalysis {
  characters: Character[];
  scenes: Scene[];
}

export enum AppStep {
  INPUT_STORY = 'INPUT_STORY',
  REVIEW_CHARACTERS = 'REVIEW_CHARACTERS',
  GENERATE_SCENES = 'GENERATE_SCENES',
}

export type ImageStyle = 'cinematic' | 'anime' | 'watercolor' | '3d-render' | 'oil-painting' | 'classic-disney';

export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';