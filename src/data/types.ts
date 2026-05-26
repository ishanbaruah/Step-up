export interface User {
  id: string;
  displayName: string;
  useAlias: boolean;
  alias: string;
  goal: string;
  dailyStepGoal: number;
  totalSteps: number;
  walletBalance: number; // euros earned
  totalEarned: number;   // lifetime euros earned
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  type: 'individual' | 'team';
  durationDays: number;
  stepTarget: number;
  joined: boolean;
  status: 'current' | 'upcoming' | 'past';
  startLabel: string;
  endLabel: string;
  resultSummary?: string;
}

export interface Participant {
  id: string;
  name: string;
  avatarSeed: string;
  totalSteps: number;
  daysCompleted: number;
  isCurrentUser: boolean;
}

export interface WaterLog {
  date: string;
  glasses: number;
  targetGlasses: number;
}

export interface SleepLog {
  date: string;
  hours: number;
}

export interface CalorieLog {
  date: string;
  consumed: number;
  burned: number;
  target: number;
}

export interface Activity {
  id: string;
  type: 'run' | 'cycle' | 'trek' | 'hike' | 'walk';
  durationMin: number;
  distanceKm: number;
  steps: number;
  calories: number;
  date: string;
}

export interface WellnessEvent {
  id: string;
  title: string;
  dateLabel: string;
  category: 'mental-health' | 'fitness' | 'nutrition';
  description: string;
}

export interface Program {
  id: string;
  title: string;
  category: string;
  provider: string;
  kind: 'course' | 'program' | 'offer';
  summary: string;
  detail: string;
  lengthLabel: string;
  enrolled?: boolean;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  avatarSeed: string;
  activityType: string;
  summary: string;
  timeLabel: string;
  cheers: number;
  cheeredByMe: boolean;
  imageUri?: string;
  durationLabel?: string;
  paceLabel?: string;
  distanceLabel?: string;
}


export interface ChallengeTask {
  id: string;
  challengeId: string;
  title: string;
  description: string;
  rewardEuros: number;
  completed: boolean;
  date: string;
}

export interface Reward {
  id: string;
  title: string;
  description: string;
  costEuros: number;
  emoji: string;
  redeemed: boolean;
}


export interface ChatMessage {
  id: string;
  challengeId: string;
  authorName: string;
  avatarSeed: string;
  text: string;
  timeLabel: string;
  isCurrentUser: boolean;
}
