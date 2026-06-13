export interface CharacterStats {
  strength: number; // Level
  strengthXp: number;
  strengthNextXp: number;

  stamina: number; // Level
  staminaXp: number;
  staminaNextXp: number;

  balance: number; // Level
  balanceXp: number;
  balanceNextXp: number;

  grip: number; // Level
  gripXp: number;
  gripNextXp: number;
}

export interface UserProfile {
  name: string;
  level: number;
  rank: string;
  stats: CharacterStats;
}

export type TrackingType = 'reps' | 'seconds';

export interface CustomExercise {
  id: string;
  name: string;
  trackingType: TrackingType;
  category: 'Push' | 'Pull' | 'Core' | 'Skill' | 'Arm Wrestling';
}

export interface LogEntry {
  id: string;
  date: string;
  exerciseName: string;
  value: number; // Reps or Seconds
  notes?: string;
  isPR?: boolean;
}

export interface ExerciseProgression {
  name: string;
  currentLevelName: string;
  levelIndex: number;
  historyValue: number;
}
