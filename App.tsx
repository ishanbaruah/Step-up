import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { seedIfNeeded } from './src/data/seed';
import AuthScreen from './src/screens/AuthScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import ChallengeDetailScreen from './src/screens/ChallengeDetailScreen';
import ChallengeChatScreen from './src/screens/ChallengeChatScreen';
import UpcomingDetailScreen from './src/screens/UpcomingDetailScreen';
import PastDetailScreen from './src/screens/PastDetailScreen';
import ProgramDetailScreen from './src/screens/ProgramDetailScreen';
import SupportScreen from './src/screens/SupportScreen';
import ActivityLoggerScreen from './src/screens/ActivityLoggerScreen';
import EventDetailScreen from './src/screens/EventDetailScreen';
import WalletScreen from './src/screens/WalletScreen';
import MainTabs from './src/navigation/MainTabs';
import type { RootStackParamList } from './src/navigation/types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    seedIfNeeded().then(() => setReady(true));
  }, []);

  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#FF6B4A" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Auth" component={AuthScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen
          name="ChallengeDetail"
          component={ChallengeDetailScreen}
          options={{ headerShown: true, headerTitle: 'Challenge', headerBackTitle: 'Back' }}
        />
        <Stack.Screen
          name="ChallengeChat"
          component={ChallengeChatScreen}
          options={({ route }) => ({
            headerShown: true,
            headerTitle: (route.params as any).challengeTitle || 'Chat',
            headerBackTitle: 'Back',
          })}
        />
        <Stack.Screen
          name="UpcomingDetail"
          component={UpcomingDetailScreen}
          options={{ headerShown: true, headerTitle: 'Upcoming', headerBackTitle: 'Back' }}
        />
        <Stack.Screen
          name="PastDetail"
          component={PastDetailScreen}
          options={{ headerShown: true, headerTitle: 'Past Challenge', headerBackTitle: 'Back' }}
        />
        <Stack.Screen
          name="ProgramDetail"
          component={ProgramDetailScreen}
          options={{ headerShown: true, headerTitle: 'Program', headerBackTitle: 'Back' }}
        />
        <Stack.Screen
          name="Support"
          component={SupportScreen}
          options={{ headerShown: true, headerTitle: 'Support', headerBackTitle: 'Back' }}
        />
        <Stack.Screen
          name="ActivityLogger"
          component={ActivityLoggerScreen}
          options={{ presentation: 'modal', headerShown: true, headerTitle: 'Log Activity' }}
        />
        <Stack.Screen
          name="EventDetail"
          component={EventDetailScreen}
          options={{ headerShown: true, headerTitle: 'Event', headerBackTitle: 'Back' }}
        />
        <Stack.Screen
          name="Wallet"
          component={WalletScreen}
          options={{ headerShown: true, headerTitle: 'Wallet', headerBackTitle: 'Back' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});
