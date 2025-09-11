// App.js - Updated to handle frailty assessment
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import LoginScreen from './components/LoginScreen';
import HomeScreen from './screens/HomeScreen';

// Make notifications show even when app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function App() {
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Request permission once when app loads
  useEffect(() => {
    async function requestPermissions() {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        console.warn('⚠️ Notifications permission not granted.');
      }
    }
    requestPermissions();
  }, []);

  // Utility: schedule daily notification
  const scheduleDailyReminder = async (hour, minute, title, body) => {
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: { hour, minute, repeats: true },
    });
  };

  // Setup reminders based on environment
  const setupHealthReminders = async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();

    if (__DEV__) {
      // 🔧 Development mode – fire in 10 seconds for quick testing
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🚀 Test Notification',
          body: 'This fired 10 seconds after login (DEV MODE)!',
        },
        trigger: { seconds: 10, repeats: false },
      });

      // Uncomment to repeat every 15s for debugging
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Debug Repeat', body: 'This repeats every 15 seconds' },
        trigger: { seconds: 15, repeats: true },
      });

      console.log('DEV MODE: Scheduled 10s test notification.');
    } else {
      // Production mode – schedule daily reminders
      await scheduleDailyReminder(9, 0, '🥤 Time to Hydrate', 'Drink a glass of water to stay fresh!');
      await scheduleDailyReminder(13, 0, '😌 Take a Break', 'Stretch and relax for 5 minutes.');
      await scheduleDailyReminder(18, 30, '🚶 Step Goal Reminder', 'You’re close to your daily step goal – finish strong!');
      await scheduleDailyReminder(21, 30, '🛌 Prepare for Sleep', 'Wind down and get ready for a good night’s rest.');
      console.log('Production reminders scheduled.');
    }
  };

  const handleLoginSuccess = (userData) => {
    console.log('Login successful:', userData);

    const userName = userData.fullName || userData.name || userData.email?.split('@')[0] || 'User';
    const frailtyScore = userData.profile?.frailtyScore || userData.frailtyScore || null;

    const completeUserData = {
      ...userData,
      name: userName,
      frailtyScore,
      age: userData.age || '',
      height: userData.height || '',
      weight: userData.weight || '',
      medicalConditions: userData.medicalConditions || [],
      medications: userData.medications || [],
      exerciseLevel: userData.exerciseLevel || 'light',
      mobilityAids: userData.mobilityAids || [],
      emergencyContact: userData.emergencyContact || { name: '', phone: '' },
      dietaryRestrictions: userData.dietaryRestrictions || [],
      fallHistory: userData.fallHistory || 'no',
      livingSituation: userData.livingSituation || 'independent',
      weeklyGoals: userData.weeklyGoals || 5,
      completedGoals: userData.completedGoals || 0,
      streakDays: userData.streakDays || 0,
      walkingTime: 30,
      steps: 4500,
    };

    console.log('Setting user with name:', completeUserData.name);
    console.log('Frailty score available:', completeUserData.frailtyScore !== null);

    setUser(completeUserData);
    setIsLoggedIn(true);

    // Schedule reminders after successful login
    setupHealthReminders();
  };

  const handleLogout = () => {
    console.log('Logging out user...');
    setUser(null);
    setIsLoggedIn(false);
    Notifications.cancelAllScheduledNotificationsAsync(); // stop reminders on logout
  };

  const handleUpdateUser = async (updatedUserData) => {
    console.log('Updating user profile:', updatedUserData);

    if (updatedUserData.frailtyScore && !user.frailtyScore) {
      try {
        const response = await fetch('https://mws-apim-test-01.azure-api.net/v1/user/frailty', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Ocp-Apim-Subscription-Key': process.env.EXPO_PUBLIC_APIM_KEY,
            'Authorization': `Bearer ${user.token}`,
          },
          body: JSON.stringify({
            userId: user.id,
            frailtyScore: updatedUserData.frailtyScore,
            frailtyCategory: updatedUserData.frailtyCategory,
            assessmentDate: updatedUserData.lastAssessment,
          }),
        });

        if (response.ok) console.log('Frailty score saved to database');
        else console.error('Failed to save frailty score to database');
      } catch (error) {
        console.error('Error saving frailty score:', error);
      }
    }

    setUser(updatedUserData);
  };

  return (
    <>
      <StatusBar style="auto" />
      {!isLoggedIn || !user ? (
        <LoginScreen onLoginSuccess={handleLoginSuccess} />
      ) : (
        <HomeScreen 
          user={user} 
          onLogout={handleLogout}
          onUpdateUser={handleUpdateUser}
        />
      )}
    </>
  );
}