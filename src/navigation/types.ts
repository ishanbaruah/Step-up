export type RootStackParamList = {
  Auth: undefined;
  Onboarding: undefined;
  Main: undefined;
  ChallengeDetail: { challengeId: string };
  ChallengeChat: { challengeId: string; challengeTitle: string };
  UpcomingDetail: { challengeId: string };
  PastDetail: { challengeId: string };
  ProgramDetail: { programId: string };
  Support: undefined;
  ActivityLogger: undefined;
  EventDetail: { eventId: string };
  Wallet: undefined;
};
