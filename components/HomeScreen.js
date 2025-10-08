import { useCallback, useEffect, useState } from 'react';
import LeaderboardScreen from './LeaderboardScreen';

import {
  Alert,
  Dimensions,
  Image,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome6';
import ChatScreen from './chatbot/ChatScreen';
import FrailtyAssessmentScreen from './FrailtyAssessment';
import EnhancedWorkoutSystem from "./HomeWorkouts";
import ProfileScreen from './ProfileScreen.js';
import StepTracker from './StepTracker';

const { width } = Dimensions.get('window');

const HomeScreen = ({ user, onLogout, onUpdateUser }) => {
  const [activeSection, setActiveSection] = useState('home');
  const [fontSize, setFontSize] = useState('normal');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showFrailtyAssessment, setShowFrailtyAssessment] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  // Load theme preference on mount
  useEffect(() => {
    // In a real app, you'd load this from AsyncStorage
    // For now, it will reset on app restart
  }, []);

  const toggleTheme = () => {
    setIsDarkTheme(!isDarkTheme);
    // In a real app, save to AsyncStorage here
  };

  // Theme colors
  const theme = {
    background: isDarkTheme ? '#1a1a1a' : '#f8f9fa',
    cardBackground: isDarkTheme ? '#2d2d2d' : '#ffffff',
    headerBackground: isDarkTheme ? '#2d2d2d' : '#ffffff',
    textPrimary: isDarkTheme ? '#ffffff' : '#1a1a1a',
    textSecondary: isDarkTheme ? '#b0b0b0' : '#666666',
    textTertiary: isDarkTheme ? '#888888' : '#555555',
    border: isDarkTheme ? '#404040' : '#e9ecef',
    borderLight: isDarkTheme ? '#333333' : '#f8f9fa',
    accent: '#22c55e',
    accentBlue: '#3b82f6',
    accentPurple: '#8b5cf6',
    accentOrange: '#f59e0b',
    accentRed: '#ef4444',
  };

  const getFontSize = useCallback((baseSize) => {
    const multiplier = fontSize === 'extra-large' ? 1.4 : fontSize === 'large' ? 1.2 : 1;
    return baseSize * multiplier;
  }, [fontSize]);

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm('Are you sure you want to sign out of LiveWell?');
      if (confirmed && onLogout) {
        onLogout();
      }
    } else {
      Alert.alert(
        'Sign Out',
        'Are you sure you want to sign out of LiveWell?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign Out', style: 'destructive', onPress: () => onLogout && onLogout() }
        ]
      );
    }
  };

  const navigationItems = [
    { id: 'home', label: 'Home', iconName: 'house', iconType: 'solid' },
    { id: 'workouts', label: 'Home Workouts', iconName: 'dumbbell', iconType: 'solid' },
    { id: 'activities', label: 'Activities', iconName: 'person-walking', iconType: 'solid' },
    { id: 'health', label: 'Health Tips', iconName: 'lightbulb', iconType: 'solid' },
    { id: 'profile', label: 'Profile', iconName: 'user', iconType: 'solid' },
    { id: 'help', label: 'Help', iconName: 'circle-question', iconType: 'solid' },
    { id: 'leaderboard', label: 'Leaderboard', iconName: 'trophy', iconType: 'solid' }
  ];

  const handleFrailtyAssessmentComplete = (results) => {
    console.log('Frailty assessment completed:', results);
  };

  if (showFrailtyAssessment) {
    return (
      <FrailtyAssessmentScreen
        user={user}
        fontSize={fontSize}
        onComplete={handleFrailtyAssessmentComplete}
        onCancel={() => setShowFrailtyAssessment(false)}
      />
    );
  }

  const handleMenuItemPress = (sectionId) => {
    setActiveSection(sectionId);
    setIsMenuOpen(false);
  };

  const healthTips = [
    {
      id: 'activity',
      title: 'Stay Active',
      description: 'Keep moving with gentle exercises',
      icon: '🚶‍♂️',
      color: '#22c55e',
      tips: ['Take daily walks', 'Try chair exercises', 'Join fitness classes']
    },
    {
      id: 'vaccinate',
      title: 'Stay Protected',
      description: 'Keep your vaccinations current',
      icon: '💉',
      color: '#3b82f6',
      tips: ['Annual flu shots', 'COVID boosters', 'Pneumonia vaccines']
    },
    {
      id: 'optimize',
      title: 'Manage Medicine',
      description: 'Take medications safely',
      icon: '💊',
      color: '#f59e0b',
      tips: ['Use pill organizers', 'Review with doctor', 'Ask pharmacist questions']
    },
    {
      id: 'interact',
      title: 'Stay Connected',
      description: 'Keep in touch with others',
      icon: '👥',
      color: '#8b5cf6',
      tips: ['Call family', 'Join groups', 'Make new friends']
    },
    {
      id: 'diet',
      title: 'Eat Well',
      description: 'Enjoy healthy foods',
      icon: '🥗',
      color: '#10b981',
      tips: ['Eat colorful foods', 'Drink water', 'Include protein']
    }
  ];

  const communityEvents = [
    {
      id: 1,
      title: 'Morning Walk Group',
      location: 'Royal Botanic Gardens',
      date: 'Today, 8:00 AM',
      participants: 12,
      description: 'Join other seniors for a gentle walk through beautiful gardens.',
      difficulty: 'Easy',
      category: 'Stay Active',
      duration: '45 mins'
    },
    {
      id: 2,
      title: 'Healthy Cooking Class',
      location: 'Community Center, Carlton',
      date: 'Tomorrow, 2:00 PM',
      participants: 8,
      description: 'Learn simple, nutritious recipes you can make at home.',
      difficulty: 'Beginner',
      category: 'Eat Well',
      duration: '2 hours'
    },
    {
      id: 3,
      title: 'Chair Tai Chi',
      location: 'Fitzroy Gardens',
      date: 'Friday, 9:00 AM',
      participants: 15,
      description: 'Gentle movements you can do sitting down.',
      difficulty: 'Very Easy',
      category: 'Stay Active',
      duration: '30 mins'
    },
    {
      id: 4,
      title: 'Social Coffee Morning',
      location: 'Melbourne Library',
      date: 'Wednesday, 10:30 AM',
      participants: 20,
      description: 'Meet new friends over coffee and conversation.',
      difficulty: 'All Welcome',
      category: 'Stay Connected',
      duration: '1.5 hours'
    },
    {
      id: 5,
      title: 'Indoor Bowling',
      location: 'Brunswick Bowling Club',
      date: 'Saturday, 1:00 PM',
      participants: 16,
      description: 'Fun, gentle sport suitable for all fitness levels.',
      difficulty: 'Easy',
      category: 'Stay Active',
      duration: '2 hours'
    }
  ];

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      backgroundColor: theme.headerBackground,
      paddingTop: Platform.OS === 'ios' ? 0 : 52,
      paddingBottom: 20,
      paddingHorizontal: 20,
      borderBottomWidth: 2,
      borderBottomColor: theme.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDarkTheme ? 0.3 : 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    headerTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20,
    },
    leftSection: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    hamburgerButton: {
      backgroundColor: theme.borderLight,
      borderRadius: 12,
      padding: 12,
      minWidth: 48,
      minHeight: 48,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: theme.border,
    },
    hamburgerIcon: {
      fontSize: 24,
      color: theme.textPrimary,
      fontWeight: 'bold',
    },
    logoContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    logo: {
      backgroundColor: '#49b4ff',
      borderRadius: 50,
      padding: 8,
      marginRight: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    logoImage: {
      width: 24,
      height: 24,
    },
    headerText: {
      flex: 1,
    },
    title: {
      fontSize: getFontSize(24),
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 2,
    },
    welcomeText: {
      fontSize: getFontSize(14),
      color: theme.textSecondary,
    },
    logoutButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.accentRed,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 12,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    logoutText: {
      color: '#ffffff',
      fontWeight: '600',
      fontSize: getFontSize(12),
    },
    fontSizeContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.borderLight,
      borderRadius: 12,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    fontSizeLabel: {
      fontSize: getFontSize(14),
      color: theme.textSecondary,
      marginRight: 12,
    },
    fontSizeButton: {
      borderWidth: 2,
      borderColor: theme.accent,
      borderRadius: 6,
      paddingHorizontal: 12,
      paddingVertical: 6,
      marginHorizontal: 3,
    },
    fontSizeButtonActive: {
      backgroundColor: theme.accent,
    },
    fontSizeButtonText: {
      color: theme.textPrimary,
      fontWeight: '600',
    },
    fontSizeButtonTextActive: {
      color: '#ffffff',
    },
    themeToggleButton: {
      backgroundColor: theme.borderLight,
      borderRadius: 12,
      padding: 12,
      borderWidth: 2,
      borderColor: theme.border,
      marginLeft: 12,
      minWidth: 48,
      minHeight: 48,
      justifyContent: 'center',
      alignItems: 'center',
    },
    menuOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      flexDirection: 'row',
    },
    menuContainer: {
      backgroundColor: theme.cardBackground,
      width: '80%',
      height: '100%',
      paddingTop: Platform.OS === 'ios' ? 60 : 30,
      paddingHorizontal: 20,
      shadowColor: '#000',
      shadowOffset: { width: 2, height: 0 },
      shadowOpacity: 0.25,
      shadowRadius: 10,
      elevation: 10,
    },
    menuHeader: {
      borderBottomWidth: 2,
      borderBottomColor: theme.border,
      paddingBottom: 20,
      marginBottom: 20,
      alignItems: 'center',
    },
    menuLogo: {
      backgroundColor: '#49b4ff',
      borderRadius: 50,
      padding: 8,
      marginBottom: 12,
    },
    menuLogoImage: {
      width: 30,
      height: 30,
    },
    menuTitle: {
      fontSize: getFontSize(24),
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 8,
    },
    menuSubtitle: {
      fontSize: getFontSize(14),
      color: theme.textSecondary,
      textAlign: 'center',
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.cardBackground,
      borderWidth: 2,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      minHeight: 64,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    menuItemActive: {
      backgroundColor: theme.accent,
      borderColor: theme.accent,
    },
    menuIcon: {
      fontSize: 24,
      marginRight: 16,
      minWidth: 32,
      textAlign: 'center',
    },
    menuLabel: {
      fontSize: getFontSize(16),
      fontWeight: '600',
      color: theme.textPrimary,
      flex: 1,
    },
    menuLabelActive: {
      color: '#ffffff',
    },
    signOutLabel: {
      color: theme.accentRed,
    },
    closeMenuArea: {
      flex: 1,
    },
    content: {
      flex: 1,
      padding: 20,
    },
    sectionTitle: {
      fontSize: getFontSize(24),
      fontWeight: '700',
      color: theme.textPrimary,
      textAlign: 'center',
      marginBottom: 12,
    },
    sectionDescription: {
      fontSize: getFontSize(16),
      color: theme.textTertiary,
      textAlign: 'center',
      marginBottom: 24,
      lineHeight: getFontSize(22),
    },
    statsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
      marginBottom: 32,
    },
    statCard: {
      flex: 1,
      minWidth: (width - 72) / 2,
      backgroundColor: theme.cardBackground,
      borderRadius: 16,
      padding: 16,
      alignItems: 'center',
      borderWidth: 2,
      borderColor: theme.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDarkTheme ? 0.3 : 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    statIcon: {
      borderRadius: 25,
      width: 50,
      height: 50,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 8,
    },
    statIconEmoji: {
      fontSize: 20,
    },
    statNumber: {
      fontSize: getFontSize(24),
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    statLabel: {
      fontSize: getFontSize(12),
      color: theme.textSecondary,
      textAlign: 'center',
    },
    healthGrid: {
      gap: 12,
      marginBottom: 32,
    },
    healthCard: {
      backgroundColor: theme.cardBackground,
      borderRadius: 16,
      padding: 20,
      borderWidth: 2,
      borderColor: theme.border,
      borderLeftWidth: 6,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDarkTheme ? 0.3 : 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    healthHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    healthIcon: {
      borderRadius: 25,
      width: 50,
      height: 50,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 16,
    },
    healthIconEmoji: {
      fontSize: 24,
    },
    healthTextContainer: {
      flex: 1,
    },
    healthTitle: {
      fontSize: getFontSize(16),
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    healthDescription: {
      fontSize: getFontSize(14),
      color: theme.textTertiary,
      lineHeight: getFontSize(18),
    },
    healthTips: {
      marginTop: 12,
    },
    healthTip: {
      fontSize: getFontSize(12),
      color: theme.textSecondary,
      marginBottom: 4,
      lineHeight: getFontSize(16),
    },
    eventCard: {
      backgroundColor: theme.cardBackground,
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
      borderWidth: 2,
      borderColor: theme.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDarkTheme ? 0.3 : 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    eventHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    eventTitle: {
      fontSize: getFontSize(16),
      fontWeight: '700',
      color: theme.textPrimary,
      flex: 1,
      marginRight: 12,
    },
    participantsBadge: {
      backgroundColor: theme.accent,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 6,
    },
    participantsText: {
      color: '#ffffff',
      fontSize: getFontSize(10),
      fontWeight: '600',
    },
    eventDescription: {
      fontSize: getFontSize(14),
      color: theme.textTertiary,
      marginBottom: 16,
      lineHeight: getFontSize(20),
    },
    eventDetails: {
      backgroundColor: theme.borderLight,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
    },
    eventDetail: {
      fontSize: getFontSize(13),
      color: theme.textPrimary,
      marginBottom: 6,
      fontWeight: '500',
    },
    joinButton: {
      backgroundColor: theme.accent,
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
    },
    joinButtonText: {
      color: '#ffffff',
      fontSize: getFontSize(14),
      fontWeight: '600',
    },
    helpContainer: {
      backgroundColor: theme.cardBackground,
      borderRadius: 16,
      padding: 24,
      alignItems: 'center',
      borderWidth: 2,
      borderColor: theme.border,
      marginBottom: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDarkTheme ? 0.3 : 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    helpIcon: {
      backgroundColor: theme.accentBlue,
      borderRadius: 30,
      width: 60,
      height: 60,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    },
    helpIconEmoji: {
      fontSize: 30,
    },
    helpTitle: {
      fontSize: getFontSize(18),
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 12,
    },
    helpText: {
      fontSize: getFontSize(14),
      color: theme.textTertiary,
      textAlign: 'center',
      lineHeight: getFontSize(20),
    },
    phoneNumber: {
      fontSize: getFontSize(16),
      fontWeight: '700',
      color: theme.accentBlue,
      marginTop: 8,
    },
    retakeButton: {
      backgroundColor: theme.accentPurple,
      borderRadius: 8,
      paddingVertical: 8,
      paddingHorizontal: 12,
      marginTop: 4,
      alignItems: 'center',
    },
    retakeButtonText: {
      color: '#ffffff',
      fontSize: getFontSize(10),
      fontWeight: '600',
    },
    chatbotButton: {
      position: 'absolute',
      bottom: 20,
      right: 20,
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: theme.accentBlue,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 8,
    },
    chatbotAvatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
    },
    dailyActivityCard: {
      marginBottom: 16,
    },
    menuIconFA: {
      marginRight: 16,
      minWidth: 32,
      textAlign: 'center',
    },
  });

  const FontSizeButtons = () => (
    <View style={styles.fontSizeContainer}>
      <Text style={styles.fontSizeLabel}>Text Size:</Text>
      {['normal', 'large', 'extra-large'].map((size, index) => (
        <TouchableOpacity
          key={size}
          style={[
            styles.fontSizeButton,
            fontSize === size && styles.fontSizeButtonActive,
          ]}
          onPress={() => setFontSize(size)}
          accessibilityLabel={`Set text size to ${size}`}
        >
          <Text
            style={[
              styles.fontSizeButtonText,
              { fontSize: 14 + (index * 2) },
              fontSize === size && styles.fontSizeButtonTextActive,
            ]}
          >
            A
          </Text>
        </TouchableOpacity>
      ))}
      
      {/* Theme Toggle Button */}
      <TouchableOpacity
        style={styles.themeToggleButton}
        onPress={toggleTheme}
        accessibilityLabel={`Switch to ${isDarkTheme ? 'light' : 'dark'} theme`}
      >
        <Icon 
          name={isDarkTheme ? 'sun' : 'moon'} 
          size={20} 
          color={isDarkTheme ? '#f59e0b' : '#6366f1'}
          solid
        />
      </TouchableOpacity>
    </View>
  );

  const HamburgerMenu = () => (
    <Modal
      visible={isMenuOpen}
      animationType='slide'
      transparent={true}
      onRequestClose={() => setIsMenuOpen(false)}
    >
      <View style={styles.menuOverlay}>
        <View style={styles.menuContainer}>
          <View style={styles.menuHeader}>
            <View style={styles.menuLogo}>
              <Image
                source={require('../assets/images/Logo.png')}
                style={styles.menuLogoImage}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.menuTitle}>LiveWell</Text>
            <Text style={styles.menuSubtitle}>Navigate your health journey</Text>
          </View>
          
          <ScrollView showsVerticalScrollIndicator={false}>
            {navigationItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.menuItem,
                  activeSection === item.id && styles.menuItemActive,
                ]}
                onPress={() => handleMenuItemPress(item.id)}
                accessibilityLabel={`Navigate to ${item.label}`}
              >
                <Icon 
                  name={item.iconName} 
                  size={24} 
                  color={activeSection === item.id ? '#ffffff' : theme.textPrimary}
                  solid={item.iconType === 'solid'}
                  style={styles.menuIconFA}
                />
                <Text style={[
                  styles.menuLabel,
                  activeSection === item.id && styles.menuLabelActive,
                ]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
            
            {/* Sign Out Button in Menu */}
            <TouchableOpacity
              style={styles.menuItem}
              onPress={handleLogout}
              accessibilityLabel="Sign out of LiveWell"
            >
              <Icon 
                name="right-from-bracket" 
                size={24} 
                color="#ef4444"
                solid={true}
                style={styles.menuIconFA}
              />
              <Text style={[styles.menuLabel, styles.signOutLabel]}>
                Sign Out
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
        
        <TouchableOpacity 
          style={styles.closeMenuArea} 
          onPress={() => setIsMenuOpen(false)}
          activeOpacity={1}
        />
      </View>
    </Modal>
  );

  const renderHomeContent = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>Your Health Dashboard</Text>
      <Text style={styles.sectionDescription}>
        Here's how you're doing with your health goals
      </Text>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#22c55e20' }]}>
            <Text style={styles.statIconEmoji}>⭐</Text>
          </View>
          <Text style={styles.statNumber}>{user.frailtyScore || '0.0'}</Text>
          <Text style={styles.statLabel}>Wellness Score</Text>
        </View>

        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#8b5cf620' }]}>
            <Text style={styles.statIconEmoji}>📋</Text>
          </View>
          <TouchableOpacity 
            style={styles.retakeButton}
            onPress={() => setShowFrailtyAssessment(true)}
            accessibilityLabel="Take wellness assessment"
          >
            <Text style={styles.retakeButtonText}>Take Assessment</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#3b82f620' }]}>
            <Text style={styles.statIconEmoji}>🎯</Text>
          </View>
          <Text style={styles.statNumber}>{0}/{3}</Text>
          <Text style={styles.statLabel}>Weekly Goals</Text>
        </View>

        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#f59e0b20' }]}>
            <Text style={styles.statIconEmoji}>🔥</Text>
          </View>
          <Text style={styles.statNumber}>{user.streakDays || 0}</Text>
          <Text style={styles.statLabel}>Day Streak</Text>
        </View>

        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#10b98120' }]}>
            <Text style={styles.statIconEmoji}>⏱️</Text>
          </View>
          <Text style={styles.statNumber}>{user.walkingTime || 0} min</Text>
          <Text style={styles.statLabel}>Walking Time</Text>
        </View>

        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#6366f120' }]}>
            <Text style={styles.statIconEmoji}>👟</Text>
          </View>
          <Text style={styles.statNumber}>{0}</Text>
          <Text style={styles.statLabel}>Steps Today</Text>
        </View>
      </View>

      <View style={[styles.statCard, styles.dailyActivityCard]}>
        <Text style={[styles.sectionTitle, { fontSize: getFontSize(18), marginBottom: 16 }]}>Daily Activity</Text>
        <StepTracker />
      </View>

      <View style={[styles.helpContainer, { backgroundColor: isDarkTheme ? '#1a3a2a' : '#f0fdf4', borderColor: theme.accent }]}>
        <View style={[styles.helpIcon, { backgroundColor: theme.accent }]}>
          <Text style={[styles.helpIconEmoji, { color: '#ffffff' }]}>💪</Text>
        </View>
        <Text style={styles.helpTitle}>Ready to Exercise?</Text>
        <Text style={styles.helpText}>
          Check out our home workouts designed specifically for seniors. Safe, effective exercises you can do anytime.
        </Text>
        <TouchableOpacity 
          style={[styles.joinButton, { backgroundColor: theme.accent, marginTop: 12 }]}
          onPress={() => setActiveSection('workouts')}
          accessibilityLabel="View home workouts"
        >
          <Text style={styles.joinButtonText}>View Home Workouts</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.helpContainer, { backgroundColor: isDarkTheme ? '#1a2a3a' : '#eff6ff', borderColor: theme.accentBlue }]}>
        <View style={[styles.helpIcon, { backgroundColor: theme.accentBlue }]}>
          <Text style={[styles.helpIconEmoji, { color: '#ffffff' }]}>🚶‍♀️</Text>
        </View>
        <Text style={styles.helpTitle}>Join Community Activities</Text>
        <Text style={styles.helpText}>
          Connect with others through fun activities around Melbourne. From walking groups to cooking classes.
        </Text>
        <TouchableOpacity 
          style={[styles.joinButton, { backgroundColor: theme.accentBlue, marginTop: 12 }]}
          onPress={() => setActiveSection('activities')}
          accessibilityLabel="View community activities"
        >
          <Text style={styles.joinButtonText}>View Activities</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderActivitiesContent = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>Community Activities</Text>
      <Text style={styles.sectionDescription}>
        Join fellow seniors in fun, healthy activities around Melbourne
      </Text>
      
      {communityEvents.map((event) => (
        <View key={event.id} style={styles.eventCard}>
          <View style={styles.eventHeader}>
            <Text style={styles.eventTitle}>{event.title}</Text>
            <View style={styles.participantsBadge}>
              <Text style={styles.participantsText}>{event.participants} joining</Text>
            </View>
          </View>
          <Text style={styles.eventDescription}>{event.description}</Text>
          <View style={styles.eventDetails}>
            <Text style={styles.eventDetail}>📍 Where: {event.location}</Text>
            <Text style={styles.eventDetail}>🕐 When: {event.date}</Text>
            <Text style={styles.eventDetail}>💪 Difficulty: {event.difficulty}</Text>
            <Text style={styles.eventDetail}>🏷️ Category: {event.category}</Text>
            <Text style={styles.eventDetail}>⏱️ Duration: {event.duration}</Text>
          </View>
          <TouchableOpacity 
            style={styles.joinButton}
            onPress={() => alert(`Joining ${event.title}! We'll send you details soon.`)}
            accessibilityLabel={`Join ${event.title} activity`}
          >
            <Text style={styles.joinButtonText}>I Want to Join This Activity</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );

  const renderHealthContent = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>Your Health Guide</Text>
      <Text style={styles.sectionDescription}>
        Five simple ways to stay healthy as you age
      </Text>
      
      <View style={styles.healthGrid}>
        {healthTips.map((tip) => (
          <View key={tip.id} style={[styles.healthCard, { borderLeftColor: tip.color }]}>
            <View style={styles.healthHeader}>
              <View style={[styles.healthIcon, { backgroundColor: `${tip.color}20` }]}>
                <Text style={styles.healthIconEmoji}>{tip.icon}</Text>
              </View>
              <View style={styles.healthTextContainer}>
                <Text style={styles.healthTitle}>{tip.title}</Text>
                <Text style={styles.healthDescription}>{tip.description}</Text>
              </View>
            </View>
            <View style={styles.healthTips}>
              {tip.tips.map((tipItem, index) => (
                <Text key={index} style={styles.healthTip}>
                  ✓ {tipItem}
                </Text>
              ))}
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderHelpContent = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>We're Here to Help</Text>
      <Text style={styles.sectionDescription}>
        If you need help or have questions, we're here for you
      </Text>
      
      <View style={styles.helpContainer}>
        <View style={styles.helpIcon}>
          <Text style={styles.helpIconEmoji}>📞</Text>
        </View>
        <Text style={styles.helpTitle}>Call Us Anytime</Text>
        <Text style={styles.helpText}>
          Talk to a real person who can help you with LiveWell or answer your health questions.
        </Text>
        <Text style={styles.phoneNumber}>1800 LIVEWELL</Text>
        <Text style={styles.helpText}>Monday to Friday, 9 AM to 5 PM</Text>
      </View>

      <View style={[styles.helpContainer, { backgroundColor: isDarkTheme ? '#1a3a2a' : '#f0fdf4', borderColor: theme.accent }]}>
        <View style={[styles.helpIcon, { backgroundColor: theme.accent }]}>
          <Text style={[styles.helpIconEmoji, { color: '#ffffff' }]}>❓</Text>
        </View>
        <Text style={styles.helpTitle}>Common Questions</Text>
        <Text style={styles.helpText}>
          • How do I make text bigger? Use the "Text Size" buttons at the top{'\n\n'}
          • How do I change theme? Tap the sun/moon icon{'\n\n'}
          • How do I join activities? Tap "Activities" and choose what you like{'\n\n'}
          • Is LiveWell free? Yes! Completely free for all seniors{'\n\n'}
          • How do I sign out? Tap the red "Sign Out" button at the top
        </Text>
      </View>

      <View style={[styles.helpContainer, { backgroundColor: isDarkTheme ? '#1a2a3a' : '#eff6ff', borderColor: theme.accentBlue }]}>
        <View style={[styles.helpIcon, { backgroundColor: theme.accentBlue }]}>
          <Text style={[styles.helpIconEmoji, { color: '#ffffff' }]}>🤖</Text>
        </View>
        <Text style={styles.helpTitle}>Health Companion</Text>
        <Text style={styles.helpText}>
          Chat with our AI health companion for instant help with health questions, medication reminders, and wellness tips.
        </Text>
        <TouchableOpacity 
          style={[styles.joinButton, { backgroundColor: theme.accentBlue, marginTop: 12 }]}
          onPress={() => setShowChatbot(true)}
          accessibilityLabel="Open health companion chat"
        >
          <Text style={styles.joinButtonText}>Chat Now</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderContent = () => {
    switch (activeSection) {
      case 'workouts': 
        return (
          <EnhancedWorkoutSystem 
            frailtyLevel={Math.round(user.frailtyScore) || 2} 
            userName={user.name}
            isDarkTheme={isDarkTheme}
          />
        );
      case 'activities': return renderActivitiesContent();
      case 'health': return renderHealthContent();
      case 'profile': return (
        <ProfileScreen
          user={user}
          onUpdateUser={onUpdateUser}
          onLogout={onLogout}
          onBack={() => setActiveSection('home')}
          isDarkTheme={isDarkTheme}
        />
      );
      case 'help': return renderHelpContent();
      case 'leaderboard': return (
        <LeaderboardScreen 
          user={user} 
          onBack={() => setActiveSection('home')} 
          isDarkTheme={isDarkTheme}
        />
      );
      default: return renderHomeContent();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.logoSection}>
            <View style={styles.headerText}>
              <Text style={styles.title}>LiveWell</Text>
              <Text style={styles.welcomeText}>Welcome back, {user.name}!</Text>
            </View>
          </View>
          
          <TouchableOpacity 
            style={styles.hamburgerButton}
            onPress={() => setIsMenuOpen(true)}
            accessibilityLabel="Open navigation menu"
          >
            <Text style={styles.hamburgerIcon}>☰</Text>
          </TouchableOpacity>
        </View>

        <FontSizeButtons />
      </View>

      {activeSection === 'workouts' ? (
        renderContent()
      ) : (
        <View style={styles.content}>
          {renderContent()}
        </View>
      )}

      <HamburgerMenu />

      <TouchableOpacity 
        style={styles.chatbotButton} 
        onPress={() => {
          setShowChatbot(false);
          setTimeout(() => setShowChatbot(true), 10);
        }}
        activeOpacity={0.8}
        accessibilityLabel="Open health companion chat"
      >
        <Image
          source={require('../assets/images/chatbot-avatar.png')}
          style={styles.chatbotAvatar}
          resizeMode="cover"
        />
      </TouchableOpacity>

      <Modal
        visible={showChatbot}
        animationType="slide"
        onRequestClose={() => setShowChatbot(false)}
        transparent={false}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: isDarkTheme ? '#1a1a1a' : '#F6F4F0' }}>
          <View style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            padding: 12, 
            backgroundColor: isDarkTheme ? '#2d2d2d' : '#fff', 
            borderBottomWidth: 1, 
            borderColor: isDarkTheme ? '#404040' : '#eee' 
          }}>
            <TouchableOpacity 
              onPress={() => setShowChatbot(false)} 
              style={{ padding: 8, marginRight: 8 }}
              accessibilityLabel="Close health companion"
            >
              <Text style={{ fontSize: 22, color: theme.accent, fontWeight: 'bold' }}>Close</Text>
            </TouchableOpacity>
            <Text style={{ fontSize: 20, fontWeight: '700', color: theme.textPrimary }}>Health Companion</Text>
          </View>
          <View style={{ flex: 1 }}>
            <ChatScreen 
              key={user.email + '-' + showChatbot} 
              email={user.email} 
              passkey={user.passkey} 
              fetchTrigger={showChatbot} 
            />
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

export default HomeScreen;