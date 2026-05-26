import { User, Challenge, Participant, WaterLog, SleepLog, CalorieLog, WellnessEvent, Program, CommunityPost, ChallengeTask, Reward, ChatMessage } from './types';
import { getItem, setItem } from '../storage';

const SEED_KEY = '@stepup_seeded';
const SEED_V2_KEY = '@stepup_v2_seeded';
const SEED_V3_KEY = '@stepup_v3_seeded_v2';
const USER_KEY = '@stepup_user';
const CHALLENGES_KEY = '@stepup_challenges';
const PARTICIPANTS_KEY = '@stepup_participants';
const WATER_KEY = '@stepup_water';
const SLEEP_KEY = '@stepup_sleep';
const CALORIES_KEY = '@stepup_calories';
const ACTIVITIES_KEY = '@stepup_activities';
const EVENTS_KEY = '@stepup_events';
const PROGRAMS_KEY = '@stepup_programs';
const COMMUNITY_KEY = '@stepup_community';
const TASKS_KEY = '@stepup_tasks';
const REWARDS_KEY = '@stepup_rewards';
const CHAT_KEY = '@stepup_chat';

export {
  USER_KEY, CHALLENGES_KEY, PARTICIPANTS_KEY,
  WATER_KEY, SLEEP_KEY, CALORIES_KEY, ACTIVITIES_KEY,
  EVENTS_KEY, PROGRAMS_KEY, COMMUNITY_KEY,
  TASKS_KEY, REWARDS_KEY, CHAT_KEY,
};

const today = new Date().toISOString().split('T')[0];

const seedUser: User = {
  id: 'user-1',
  displayName: '',
  useAlias: false,
  alias: '',
  goal: '',
  dailyStepGoal: 10000,
  totalSteps: 0,
  walletBalance: 0,
  totalEarned: 0,
};

const seedChallenges: Challenge[] = [
  {
    id: 'challenge-1',
    title: 'Walk 5,000+ Steps for 16 Days',
    description: 'Complete a 16-day streak of walking at least 5,000 steps every day.',
    type: 'individual',
    durationDays: 16,
    stepTarget: 5000,
    joined: false,
    status: 'current',
    startLabel: 'Started May 20',
    endLabel: 'Ends Jun 5',
  },
  {
    id: 'challenge-2',
    title: '10K Daily Challenge',
    description: 'Hit 10,000 steps every day for 21 days straight.',
    type: 'individual',
    durationDays: 21,
    stepTarget: 10000,
    joined: false,
    status: 'upcoming',
    startLabel: 'Starts Jun 10',
    endLabel: 'Ends Jul 1',
  },
  {
    id: 'challenge-3',
    title: 'Team Step Marathon',
    description: 'Work together with your team to collectively reach 500,000 steps in 14 days.',
    type: 'team',
    durationDays: 14,
    stepTarget: 500000,
    joined: false,
    status: 'upcoming',
    startLabel: 'Starts Jun 15',
    endLabel: 'Ends Jun 29',
  },
  {
    id: 'challenge-4',
    title: 'Spring Walking Challenge',
    description: 'Walk 7,000 steps daily for 14 days to welcome spring.',
    type: 'individual',
    durationDays: 14,
    stepTarget: 7000,
    joined: true,
    status: 'past',
    startLabel: 'Started Apr 1',
    endLabel: 'Ended Apr 14',
    resultSummary: 'You finished 4th of 8 · 89,600 steps',
  },
  {
    id: 'challenge-5',
    title: 'February Fitness Blitz',
    description: 'A 10-day team challenge to collectively hit 300,000 steps.',
    type: 'team',
    durationDays: 10,
    stepTarget: 300000,
    joined: true,
    status: 'past',
    startLabel: 'Started Feb 10',
    endLabel: 'Ended Feb 20',
    resultSummary: 'Your team finished 2nd · 312,400 total steps',
  },
];

const seedParticipants: Participant[] = [
  { id: 'p-1', name: 'Alex Johnson', avatarSeed: 'AJ', totalSteps: 72400, daysCompleted: 14, isCurrentUser: false },
  { id: 'p-2', name: 'Maria Chen', avatarSeed: 'MC', totalSteps: 68200, daysCompleted: 13, isCurrentUser: false },
  { id: 'p-3', name: 'Sam Patel', avatarSeed: 'SP', totalSteps: 61500, daysCompleted: 12, isCurrentUser: false },
  { id: 'p-4', name: 'Jordan Lee', avatarSeed: 'JL', totalSteps: 55800, daysCompleted: 11, isCurrentUser: false },
  { id: 'p-5', name: 'Taylor Kim', avatarSeed: 'TK', totalSteps: 48300, daysCompleted: 9, isCurrentUser: false },
  { id: 'p-6', name: 'Casey Rivera', avatarSeed: 'CR', totalSteps: 41000, daysCompleted: 8, isCurrentUser: false },
  { id: 'p-7', name: 'Morgan Wu', avatarSeed: 'MW', totalSteps: 33700, daysCompleted: 6, isCurrentUser: false },
  { id: 'user-1', name: 'You', avatarSeed: 'YO', totalSteps: 0, daysCompleted: 0, isCurrentUser: true },
];

const seedWater: WaterLog = { date: today, glasses: 3, targetGlasses: 8 };

const seedSleep: SleepLog = { date: today, hours: 6.5 };

const seedCalories: CalorieLog = { date: today, consumed: 1200, burned: 0, target: 2000 };

const seedEvents: WellnessEvent[] = [
  {
    id: 'event-1',
    title: 'Mindfulness & Meditation Session',
    dateLabel: 'Jun 2, 12:00 PM',
    category: 'mental-health',
    description: 'A guided 30-minute meditation session focused on stress reduction and mindful breathing techniques. Open to all experience levels.',
  },
  {
    id: 'event-2',
    title: 'Managing Work-Life Balance',
    dateLabel: 'Jun 5, 2:00 PM',
    category: 'mental-health',
    description: 'Interactive workshop on setting boundaries, managing energy, and building sustainable work habits for long-term wellbeing.',
  },
  {
    id: 'event-3',
    title: 'Stress Resilience Workshop',
    dateLabel: 'Jun 9, 11:00 AM',
    category: 'mental-health',
    description: 'Learn practical tools for building resilience, recognizing stress signals early, and developing healthy coping strategies.',
  },
  {
    id: 'event-4',
    title: 'Sleep Hygiene Talk',
    dateLabel: 'Jun 12, 1:00 PM',
    category: 'mental-health',
    description: 'Expert-led session on improving sleep quality through environment, routine, and habit changes.',
  },
];

const seedPrograms: Program[] = [
  {
    id: 'prog-1',
    title: 'Foundations of Nutrition',
    category: 'Nutrition',
    provider: 'WellCo Health',
    kind: 'course',
    summary: '6-week course covering macros, meal planning, and mindful eating.',
    detail: 'This comprehensive course covers macronutrient balance, meal prep strategies, reading food labels, mindful eating practices, and building sustainable nutrition habits. Includes weekly assignments and a personal nutrition plan.',
    lengthLabel: '6 weeks',
  },
  {
    id: 'prog-2',
    title: 'Desk Ergonomics & Movement',
    category: 'Fitness',
    provider: 'OfficeFit',
    kind: 'course',
    summary: 'Short course on posture, desk setup, and micro-movement breaks.',
    detail: 'Learn how to set up your workspace ergonomically, incorporate 5-minute movement breaks throughout your day, and prevent common desk-related strain injuries. Includes video demonstrations and a 30-day habit tracker.',
    lengthLabel: '2 weeks',
  },
  {
    id: 'prog-3',
    title: 'Couch to 5K Running Program',
    category: 'Fitness',
    provider: 'RunWell',
    kind: 'program',
    summary: '8-week progressive running program for beginners.',
    detail: 'A structured walk-to-run program that gradually builds your endurance over 8 weeks. Three sessions per week with clear instructions for each day. Suitable for complete beginners.',
    lengthLabel: '8 weeks',
  },
  {
    id: 'prog-4',
    title: 'Mental Wellness Toolkit',
    category: 'Mental Health',
    provider: 'MindSpace',
    kind: 'program',
    summary: '4-week program with daily exercises for stress management.',
    detail: 'Daily 10-minute exercises covering breathing techniques, journaling prompts, gratitude practices, and cognitive reframing. Designed to build a sustainable mental wellness routine.',
    lengthLabel: '4 weeks',
  },
  {
    id: 'prog-5',
    title: '20% Off Gym Membership',
    category: 'Fitness',
    provider: 'FitZone Gyms',
    kind: 'offer',
    summary: 'Exclusive corporate discount on annual gym membership.',
    detail: 'Redeem this offer for 20% off an annual FitZone membership. Includes access to all locations, group classes, and a free fitness assessment. Valid for new memberships only.',
    lengthLabel: 'Valid until Dec 31',
  },
  {
    id: 'prog-6',
    title: 'Healthy Snack Box',
    category: 'Nutrition',
    provider: 'NutriBox',
    kind: 'offer',
    summary: 'Monthly delivery of curated healthy snacks at a discounted rate.',
    detail: 'Get a monthly box of nutritionist-approved snacks delivered to your desk. Includes a mix of protein bars, dried fruits, nuts, and low-sugar treats. Corporate rate: 30% off retail.',
    lengthLabel: 'Monthly subscription',
  },
];

const seedCommunityPosts: CommunityPost[] = [
  {
    id: 'post-1',
    authorName: 'Alex Johnson',
    avatarSeed: 'AJ',
    activityType: 'run',
    summary: 'Morning 5K run around the park — great way to start the day!',
    timeLabel: '2h ago',
    cheers: 5,
    cheeredByMe: false,
    durationLabel: '00:28:15',
    paceLabel: '5:39',
    distanceLabel: '5.01',
  },
  {
    id: 'post-2',
    authorName: 'Maria Chen',
    avatarSeed: 'MC',
    activityType: 'walk',
    summary: 'Lunchtime walk with the team. 4,200 steps in 30 minutes.',
    timeLabel: '3h ago',
    cheers: 8,
    cheeredByMe: false,
    durationLabel: '00:30:00',
    paceLabel: '14:17',
    distanceLabel: '2.10',
  },
  {
    id: 'post-3',
    authorName: 'Sam Patel',
    avatarSeed: 'SP',
    activityType: 'cycle',
    summary: 'Cycled to work today — 12km each way. Feeling energized!',
    timeLabel: '5h ago',
    cheers: 12,
    cheeredByMe: false,
    durationLabel: '00:45:30',
    paceLabel: '3:47',
    distanceLabel: '12.00',
  },
  {
    id: 'post-4',
    authorName: 'Jordan Lee',
    avatarSeed: 'JL',
    activityType: 'hike',
    summary: 'Weekend hike at Blue Mountain trail. 8km, beautiful views.',
    timeLabel: '1d ago',
    cheers: 15,
    cheeredByMe: false,
    durationLabel: '01:45:00',
    paceLabel: '13:07',
    distanceLabel: '8.00',
  },
  {
    id: 'post-5',
    authorName: 'Taylor Kim',
    avatarSeed: 'TK',
    activityType: 'walk',
    summary: 'Hit my 10K step goal for the 7th day in a row!',
    timeLabel: '1d ago',
    cheers: 20,
    cheeredByMe: false,
    durationLabel: '01:20:00',
    paceLabel: '12:00',
    distanceLabel: '6.67',
  },
  {
    id: 'post-6',
    authorName: 'Casey Rivera',
    avatarSeed: 'CR',
    activityType: 'trek',
    summary: 'Completed the riverside trek — 6km with some great elevation.',
    timeLabel: '2d ago',
    cheers: 7,
    cheeredByMe: false,
    durationLabel: '01:10:00',
    paceLabel: '11:40',
    distanceLabel: '6.00',
  },
  {
    id: 'post-7',
    authorName: 'Morgan Wu',
    avatarSeed: 'MW',
    activityType: 'run',
    summary: 'First time running 3km without stopping. Small wins!',
    timeLabel: '2d ago',
    cheers: 22,
    cheeredByMe: false,
    durationLabel: '00:22:30',
    paceLabel: '7:30',
    distanceLabel: '3.00',
  },
];

export async function seedIfNeeded(): Promise<void> {
  const alreadySeeded = await getItem<boolean>(SEED_KEY);
  if (!alreadySeeded) {
    await setItem(USER_KEY, seedUser);
    await setItem(PARTICIPANTS_KEY, seedParticipants);
    await setItem(SEED_KEY, true);
  }

  // v2 seed: always write v2 data if not yet seeded
  const v2Seeded = await getItem<boolean>(SEED_V2_KEY);
  if (!v2Seeded) {
    await setItem(CHALLENGES_KEY, seedChallenges);
    await setItem(WATER_KEY, seedWater);
    await setItem(SLEEP_KEY, seedSleep);
    await setItem(CALORIES_KEY, seedCalories);
    await setItem(ACTIVITIES_KEY, [] as any[]);
    await setItem(EVENTS_KEY, seedEvents);
    await setItem(PROGRAMS_KEY, seedPrograms);
    await setItem(COMMUNITY_KEY, seedCommunityPosts);
    await setItem(SEED_V2_KEY, true);
  }

  // v3 seed: wallet, tasks, rewards
  const v3Seeded = await getItem<boolean>(SEED_V3_KEY);
  if (!v3Seeded) {
    const seedTasks: ChallengeTask[] = [
      {
        id: 'task-1',
        challengeId: 'challenge-1',
        title: 'Log Water Intake',
        description: 'Log at least 1 glass of water today',
        rewardEuros: 1,
        completed: false,
        date: today,
      },
      {
        id: 'task-2',
        challengeId: 'challenge-1',
        title: 'Walk 5,000 Steps',
        description: 'Complete 5,000 steps today',
        rewardEuros: 2,
        completed: false,
        date: today,
      },
      {
        id: 'task-3',
        challengeId: 'challenge-1',
        title: 'Log a Workout',
        description: 'Log any activity using the + button',
        rewardEuros: 1,
        completed: false,
        date: today,
      },
      {
        id: 'task-4',
        challengeId: 'challenge-1',
        title: 'Drink 6 Glasses of Water',
        description: 'Reach 6 glasses on the water tracker',
        rewardEuros: 2,
        completed: false,
        date: today,
      },
      {
        id: 'task-5',
        challengeId: 'challenge-1',
        title: 'Sleep 7+ Hours',
        description: 'Log at least 7 hours of sleep',
        rewardEuros: 1,
        completed: false,
        date: today,
      },
      {
        id: 'task-6',
        challengeId: 'challenge-1',
        title: 'Post to Community',
        description: 'Share an activity in the community feed',
        rewardEuros: 1,
        completed: false,
        date: today,
      },
      {
        id: 'task-7',
        challengeId: 'challenge-1',
        title: 'Read a Library Article',
        description: 'Open any article from the Programs library',
        rewardEuros: 1,
        completed: false,
        date: today,
      },
      {
        id: 'task-8',
        challengeId: 'challenge-1',
        title: 'Cheer a Teammate',
        description: 'Like someone\'s post in the community',
        rewardEuros: 1,
        completed: false,
        date: today,
      },
      {
        id: 'task-9',
        challengeId: 'challenge-1',
        title: 'Hit 10,000 Steps',
        description: 'Reach your daily step goal',
        rewardEuros: 3,
        completed: false,
        date: today,
      },
      {
        id: 'task-10',
        challengeId: 'challenge-1',
        title: 'Log Calories',
        description: 'Track at least one meal in the calorie tracker',
        rewardEuros: 1,
        completed: false,
        date: today,
      },
    ];

    const seedRewards: Reward[] = [
      {
        id: 'reward-1',
        title: '€5 Amazon Gift Card',
        description: 'Redeem for a €5 Amazon voucher sent to your email.',
        costEuros: 5,
        emoji: '🎁',
        redeemed: false,
      },
      {
        id: 'reward-2',
        title: '€10 Amazon Gift Card',
        description: 'Redeem for a €10 Amazon voucher sent to your email.',
        costEuros: 10,
        emoji: '🛍️',
        redeemed: false,
      },
      {
        id: 'reward-3',
        title: '€25 Amazon Gift Card',
        description: 'Redeem for a €25 Amazon voucher sent to your email.',
        costEuros: 25,
        emoji: '💎',
        redeemed: false,
      },
    ];

    await setItem(TASKS_KEY, seedTasks);
    await setItem(REWARDS_KEY, seedRewards);

    // Ensure user has wallet fields
    const existingUser = await getItem<User>(USER_KEY);
    if (existingUser && existingUser.walletBalance === undefined) {
      await setItem(USER_KEY, { ...existingUser, walletBalance: 0, totalEarned: 0 });
    }

    const seedChat: ChatMessage[] = [
      { id: 'msg-1', challengeId: 'challenge-1', authorName: 'Alex Johnson', avatarSeed: 'AJ', text: 'Good luck everyone! Let\'s crush this challenge 💪', timeLabel: '2d ago', isCurrentUser: false },
      { id: 'msg-2', challengeId: 'challenge-1', authorName: 'Maria Chen', avatarSeed: 'MC', text: 'Already at 4,800 steps today. Almost there!', timeLabel: '1d ago', isCurrentUser: false },
      { id: 'msg-3', challengeId: 'challenge-1', authorName: 'Sam Patel', avatarSeed: 'SP', text: 'The weather is perfect for walking this week', timeLabel: '1d ago', isCurrentUser: false },
      { id: 'msg-4', challengeId: 'challenge-1', authorName: 'Jordan Lee', avatarSeed: 'JL', text: 'Who else is doing lunchtime walks?', timeLabel: '5h ago', isCurrentUser: false },
      { id: 'msg-5', challengeId: 'challenge-1', authorName: 'Taylor Kim', avatarSeed: 'TK', text: 'Me! It really helps break up the day 🙌', timeLabel: '3h ago', isCurrentUser: false },
    ];
    await setItem(CHAT_KEY, seedChat);

    await setItem(SEED_V3_KEY, true);
  }
}
