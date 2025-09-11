import { useState } from 'react';
import HomeWorkouts from "./HomeWorkouts";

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
import ChatScreen from './chatbot/ChatScreen';
import FrailtyAssessmentScreen from './FrailtyAssessment';
import ProfileScreen from './ProfileScreen.js';
import StepTracker from './StepTracker';

const { width } = Dimensions.get('window');

const HomeScreen = ({ user, onLogout, onUpdateUser }) => {
  const [activeSection, setActiveSection] = useState('home');
  const [fontSize, setFontSize] = useState('normal');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showFrailtyAssessment, setShowFrailtyAssessment] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [editedProfile, setEditedProfile] = useState({
    name: user.name || '',
    email: user.email || '',
    phoneNumber: user.phoneNumber || '',
    age: user.age || '',
    height: user.height || '',
    weight: user.weight || '',
    medicalConditions: user.medicalConditions || [],
    medications: user.medications || [],
    exerciseLevel: user.exerciseLevel || 'light',
    mobilityAids: user.mobilityAids || [],
    emergencyContact: user.emergencyContact || { name: '', phone: '' },
    dietaryRestrictions: user.dietaryRestrictions || [],
    fallHistory: user.fallHistory || 'no',
    livingSituation: user.livingSituation || 'independent'
  });

  const getFontSize = (baseSize) => {
    const multiplier = fontSize === 'extra-large' ? 1.4 : fontSize === 'large' ? 1.2 : 1;
    return baseSize * multiplier;
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      // Web: use browser confirm dialog
      const confirmed = window.confirm('Are you sure you want to sign out of LiveWell?');
      if (confirmed && onLogout) {
        onLogout();
      }
    } else {
      // Mobile (iOS/Android): use React Native alert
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

  const homeWorkouts = [
    {
      id: "stretch",
      title: "Morning Stretches",
      description: "Gentle stretches to wake up your body",
      icon: "🤸‍♀️",
      color: "#22c55e",
    },
    {
      id: "chair-squats",
      title: "Chair Squats",
      description: "Strengthen legs using a sturdy chair",
      icon: "🪑",
      color: "#f59e0b",
    },
    {
      id: "arm-raises",
      title: "Arm Raises",
      description: "Light arm exercises with or without weights",
      icon: "💪",
      color: "#3b82f6",
    },
    {
      id: "breathing",
      title: "Breathing Exercise",
      description: "Relax and boost oxygen flow with deep breaths",
      icon: "🌬️",
      color: "#8b5cf6",
    },
  ];


  const navigationItems = [
    { id: 'home', label: 'Home', icon: '🏠' },
    { id: 'health', label: 'Health Tips', icon: '💡' },
    { id: 'events', label: 'Activities', icon: '🚶‍♀️' },
    { id: 'profile', label: 'Profile', icon: '👤' },
    { id: 'help', label: 'Help', icon: '❓' }
  ];

  const handleFrailtyAssessmentComplete = (results) => {
    console.log('Frailty assessment completed:', results);
    
    // Update user data with the new frailty score
    const updatedUser = {
      ...user,
      frailtyScore: results.frailtyScore,
      frailtyCategory: results.frailtyCategory,
      lastAssessment: results.completedAt,
    };
    
    // Update user in parent component
    if (onUpdateUser) {
      onUpdateUser(updatedUser);
    }
    
    // Close the assessment screen
    setShowFrailtyAssessment(false);
    
    // Show success message
    if (typeof window !== 'undefined') {
      window.alert(`Assessment completed! Your wellness score is ${results.frailtyScore}/5.0`);
    }
  };

  // Update your return statement at the bottom of the HomeScreen component:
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

  const avoidFramework = [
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
      category: 'Stay Active'
    },
    {
      id: 2,
      title: 'Healthy Cooking Class',
      location: 'Community Center, Carlton',
      date: 'Tomorrow, 2:00 PM',
      participants: 8,
      description: 'Learn simple, nutritious recipes you can make at home.',
      difficulty: 'Beginner',
      category: 'Eat Well'
    },
    {
      id: 3,
      title: 'Chair Tai Chi',
      location: 'Fitzroy Gardens',
      date: 'Friday, 9:00 AM',
      participants: 15,
      description: 'Gentle movements you can do sitting down.',
      difficulty: 'Very Easy',
      category: 'Stay Active'
    }
  ];

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#f8f9fa',
    },
    header: {
      backgroundColor: '#ffffff',
      paddingTop: 30,
      paddingBottom: 20,
      paddingHorizontal: 20,
      borderBottomWidth: 2,
      borderBottomColor: '#e9ecef',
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
      backgroundColor: '#fff',
      borderRadius: 12,
      padding: 12,
      marginRight: 16,
      minWidth: 48,
      minHeight: 48,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    hamburgerIcon: {
      fontSize: 24,
      color: '#000',
      fontWeight: 'bold',
    },
    logoContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    logo: {
      borderRadius: 50,
      padding: 5,
      marginRight: 12,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth:5,
      borderColor:'rgb(34, 197, 94)',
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
      color: '#1a1a1a',
      marginBottom: 2,
    },
    welcomeText: {
      fontSize: getFontSize(14),
      color: '#666666',
    },
    logoutButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#ef4444',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 12,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    logoutEmoji: {
      fontSize: 16,
      marginRight: 8,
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
      backgroundColor: '#f8f9fa',
      borderRadius: 12,
      padding: 12,
    },
    fontSizeLabel: {
      fontSize: getFontSize(14),
      color: '#666666',
      marginRight: 12,
    },
    fontSizeButton: {
      borderWidth: 2,
      borderColor: '#22c55e',
      borderRadius: 6,
      paddingHorizontal: 12,
      paddingVertical: 6,
      marginHorizontal: 3,
    },
    fontSizeButtonActive: {
      backgroundColor: '#22c55e',
    },
    fontSizeButtonText: {
      color: '#1a1a1a',
      fontWeight: '600',
    },
    fontSizeButtonTextActive: {
      color: '#ffffff',
    },
    // Hamburger menu styles
    menuOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      flexDirection: 'row',
    },
    menuContainer: {
      backgroundColor: '#ffffff',
      width: '100%',
      height: '100vh',
      paddingTop: 60,
      paddingHorizontal: 20,
      shadowColor: '#000',
      shadowOffset: { width: 2, height: 0 },
      shadowOpacity: 0.25,
      shadowRadius: 10,
      elevation: 10,
    },
    menuHeader: {
      borderBottomWidth: 2,
      borderBottomColor: '#e9ecef',
      paddingBottom: 20,
      marginBottom: 20,
      alignItems: 'center',
    },
    menuLogo: {
      backgroundColor: '#fff',
      borderRadius: 50,
      padding: 5,
      marginBottom: 12,
      borderWidth:5,
      borderColor:'#22c55e',
    },
    menuLogoImage: {
      width: 30,
      height: 30,
    },
    menuTitle: {
      fontSize: getFontSize(24),
      fontWeight: '700',
      color: '#1a1a1a',
      marginBottom: 8,
    },
    menuSubtitle: {
      fontSize: getFontSize(14),
      color: '#666666',
      textAlign: 'center',
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#ffffff',
      borderWidth: 2,
      borderColor: '#e9ecef',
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
      backgroundColor: '#22c55e',
      borderColor: '#22c55e',
    },
    menuIcon: {
      fontSize: 28,
      marginRight: 16,
      minWidth: 40,
      textAlign: 'center',
    },
    menuLabel: {
      fontSize: getFontSize(18),
      fontWeight: '600',
      color: '#1a1a1a',
      flex: 1,
    },
    menuLabelActive: {
      color: '#ffffff',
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
      color: '#1a1a1a',
      textAlign: 'center',
      marginBottom: 16,
    },
    sectionDescription: {
      fontSize: getFontSize(16),
      color: '#555555',
      textAlign: 'center',
      marginBottom: 24,
      lineHeight: getFontSize(24),
    },
    statsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
      marginBottom: 32,
    },
    statCard: {
      flex: 1,
      minWidth: (width - 72) / 2,
      backgroundColor: '#ffffff',
      borderRadius: 16,
      padding: 20,
      alignItems: 'center',
      borderWidth: 2,
      borderColor: '#e9ecef',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    statIcon: {
      borderRadius: 30,
      width: 60,
      height: 60,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 12,
    },
    statIconEmoji: {
      fontSize: 24,
    },
    statNumber: {
      fontSize: getFontSize(28),
      fontWeight: '700',
      color: '#1a1a1a',
      marginBottom: 4,
    },
    statLabel: {
      fontSize: getFontSize(12),
      color: '#666666',
      textAlign: 'center',
    },
    avoidGrid: {
      gap: 16,
      marginBottom: 32,
    },
    avoidCard: {
      backgroundColor: '#ffffff',
      borderRadius: 16,
      padding: 20,
      borderWidth: 3,
      borderColor: '#e9ecef',
      flexDirection: 'row',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    avoidIcon: {
      borderRadius: 30,
      width: 60,
      height: 60,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 16,
    },
    avoidIconEmoji: {
      fontSize: 30,
    },
    avoidTextContainer: {
      flex: 1,
    },
    avoidTitle: {
      fontSize: getFontSize(18),
      fontWeight: '700',
      color: '#1a1a1a',
      marginBottom: 4,
    },
    avoidDescription: {
      fontSize: getFontSize(14),
      color: '#555555',
      lineHeight: getFontSize(20),
    },
    eventCard: {
      backgroundColor: '#ffffff',
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
      borderWidth: 2,
      borderColor: '#e9ecef',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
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
      fontSize: getFontSize(18),
      fontWeight: '700',
      color: '#1a1a1a',
      flex: 1,
      marginRight: 12,
    },
    participantsBadge: {
      backgroundColor: '#22c55e',
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 6,
    },
    participantsText: {
      color: '#ffffff',
      fontSize: getFontSize(12),
      fontWeight: '600',
    },
    eventDescription: {
      fontSize: getFontSize(14),
      color: '#555555',
      marginBottom: 16,
      lineHeight: getFontSize(20),
    },
    eventDetails: {
      backgroundColor: '#f8f9fa',
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
    },
    eventDetail: {
      fontSize: getFontSize(14),
      color: '#1a1a1a',
      marginBottom: 6,
      fontWeight: '500',
    },
    joinButton: {
      backgroundColor: '#22c55e',
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
    },
    joinButtonText: {
      color: '#ffffff',
      fontSize: getFontSize(16),
      fontWeight: '600',
    },
    helpContainer: {
      backgroundColor: '#ffffff',
      borderRadius: 16,
      padding: 24,
      alignItems: 'center',
      borderWidth: 2,
      borderColor: '#e9ecef',
      marginBottom: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    helpIcon: {
      backgroundColor: '#3b82f6',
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
      fontSize: getFontSize(20),
      fontWeight: '700',
      color: '#1a1a1a',
      marginBottom: 12,
    },
    helpText: {
      fontSize: getFontSize(16),
      color: '#555555',
      textAlign: 'center',
      lineHeight: getFontSize(24),
    },
    phoneNumber: {
      fontSize: getFontSize(18),
      fontWeight: '700',
      color: '#3b82f6',
      marginTop: 8,
    },
    inputContainer: {
      marginBottom: 20,
    },
    inputLabel: {
      fontSize: getFontSize(16),
      color: '#1a1a1a',
      fontWeight: '600',
      marginBottom: 8,
    },
    textInput: {
      borderWidth: 2,
      borderColor: '#e9ecef',
      borderRadius: 12,
      padding: 16,
      fontSize: getFontSize(16),
      color: '#1a1a1a',
      backgroundColor: '#ffffff',
      minHeight: 56,
    },
    optionButton: {
      borderWidth: 2,
      borderColor: '#e9ecef',
      borderRadius: 8,
      paddingHorizontal: 16,
      paddingVertical: 8,
      backgroundColor: '#ffffff',
    },
    optionButtonActive: {
      backgroundColor: '#22c55e',
      borderColor: '#22c55e',
    },
    optionButtonText: {
      fontSize: getFontSize(14),
      color: '#1a1a1a',
      fontWeight: '500',
    },
    optionButtonTextActive: {
      color: '#ffffff',
    },
    checkboxOption: {
      borderWidth: 2,
      borderColor: '#e9ecef',
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 6,
      backgroundColor: '#ffffff',
      margin: 2,
    },
    checkboxOptionActive: {
      backgroundColor: '#3b82f6',
      borderColor: '#3b82f6',
    },
    checkboxOptionText: {
      fontSize: getFontSize(12),
      color: '#1a1a1a',
      fontWeight: '500',
    },
    checkboxOptionTextActive: {
      color: '#ffffff',
    },
    tipCard: {
      backgroundColor: '#f8f9fa',
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 2,
      borderColor: '#e9ecef',
    },
    retakeButton: {
      backgroundColor: '#8b5cf6',
      borderRadius: 6,
      paddingVertical: 10,
      paddingHorizontal: 10,
      marginTop: 8,
      alignItems: 'center',
    },
    retakeButtonText: {
      color: '#ffffff',
      fontSize: getFontSize(12),
      fontWeight: '600',
    },
    chatbotButton: {
    position: 'absolute',
    bottom: 5,
    left: '50%',
    marginLeft: -35, // half of the button width to center it
    width: 70,
    height: 70,
    borderRadius: 30,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  chatbotAvatar: {
    width: 50,
    height: 50,
    borderRadius: 20,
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
    </View>
  );

  const HamburgerMenu = () => (
    <Modal
      visible={isMenuOpen}
      animationType='none'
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
          
          {navigationItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.menuItem,
                activeSection === item.id && styles.menuItemActive,
              ]}
              onPress={() => handleMenuItemPress(item.id)}
            >
              <Text style={styles.menuIcon}>{item.icon}</Text>
              <Text style={[
                styles.menuLabel,
                activeSection === item.id && styles.menuLabelActive,
              ]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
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
        Here&#39;s how you&#39;re doing with your health goals
      </Text>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#22c55e20' }]}>
            <Text style={styles.statIconEmoji}>⭐</Text>
          </View>
          <Text style={styles.statNumber}>{user.frailtyScore}</Text>
          <Text style={styles.statLabel}>Wellness Score</Text>
        </View>
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#22c55e20' }]}>
            <Text style={styles.statIconEmoji}>📝</Text>
          </View>
          <TouchableOpacity 
            style={styles.retakeButton}
            onPress={() => setShowFrailtyAssessment(true)}
          >
            <Text style={styles.retakeButtonText}>Retake Assessment</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#3b82f620' }]}>
            <Text style={styles.statIconEmoji}>🎯</Text>
          </View>
          <Text style={styles.statNumber}>{user.completedGoals}/{user.weeklyGoals}</Text>
          <Text style={styles.statLabel}>Weekly Goals</Text>
        </View>

        <View style={styles.statCard}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Daily Activity</Text>
            <StepTracker />
          </View>
        </View>

        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#f59e0b20' }]}>
            <Text style={styles.statIconEmoji}>🔥</Text>
          </View>
          <Text style={styles.statNumber}>{user.streakDays}</Text>
          <Text style={styles.statLabel}>Day Streak</Text>
        </View>

        {/* Walking Time */}
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#10b98120' }]}>
            <Text style={styles.statIconEmoji}>⏱️</Text>
          </View>
          <Text style={styles.statNumber}>{user.walkingTime || 0} min</Text>
          <Text style={styles.statLabel}>Walking Time</Text>
        </View>

        {/* Steps */}
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#6366f120' }]}>
            <Text style={styles.statIconEmoji}>👟</Text>
          </View>
          <Text style={styles.statNumber}>{user.steps || 0}</Text>
          <Text style={styles.statLabel}>Steps Today</Text>
        </View>
      </View>

      <HomeWorkouts
  workouts={homeWorkouts}
  onSelect={(workout) => alert(`Selected: ${workout.title}`)}
/>

      {/* <HealthTips
        tips={avoidFramework.slice(0, 3)}
        onSelectTip={() => setActiveSection("health")}
      /> */}

      <Text style={[styles.sectionTitle, {marginTop:20}]}>Today&#39;s Activities</Text>
      <Text style={styles.sectionDescription}>
        Join others in your community
      </Text>
      
      {communityEvents.slice(0, 2).map((event) => (
        <View key={event.id} style={styles.eventCard}>
          <View style={styles.eventHeader}>
            <Text style={styles.eventTitle}>{event.title}</Text>
            <View style={styles.participantsBadge}>
              <Text style={styles.participantsText}>{event.participants} joining</Text>
            </View>
          </View>
          <Text style={styles.eventDescription}>{event.description}</Text>
          <View style={styles.eventDetails}>
            <Text style={styles.eventDetail}>📍 {event.location}</Text>
            <Text style={styles.eventDetail}>🕐 {event.date}</Text>
            <Text style={styles.eventDetail}>💪 {event.difficulty}</Text>
          </View>
          <TouchableOpacity style={styles.joinButton}>
            <Text style={styles.joinButtonText}>Join This Activity</Text>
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
      
      <View style={styles.avoidGrid}>
        {avoidFramework.map((item) => (
          <View key={item.id} style={[styles.avoidCard, { borderLeftColor: item.color, borderLeftWidth: 6 }]}>
            <View style={[styles.avoidIcon, { backgroundColor: `${item.color}20` }]}>
              <Text style={styles.avoidIconEmoji}>{item.icon}</Text>
            </View>
            <View style={styles.avoidTextContainer}>
              <Text style={styles.avoidTitle}>{item.title}</Text>
              <Text style={styles.avoidDescription}>{item.description}</Text>
              {item.tips.map((tip, index) => (
                <Text key={index} style={[styles.avoidDescription, { marginTop: 4, fontSize: getFontSize(12) }]}>
                  ✓ {tip}
                </Text>
              ))}
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderEventsContent = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>Activities For You</Text>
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
          </View>
          <TouchableOpacity style={styles.joinButton}>
            <Text style={styles.joinButtonText}>I Want to Join This Activity</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );

  const renderHelpContent = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>We&#39;re Here to Help</Text>
      <Text style={styles.sectionDescription}>
        If you need help or have questions, we&#39;re here for you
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

      <View style={[styles.helpContainer, { backgroundColor: '#f0fdf4', borderColor: '#22c55e' }]}>
        <View style={[styles.helpIcon, { backgroundColor: '#22c55e' }]}>
          <Text style={[styles.helpIconEmoji, { color: '#ffffff' }]}>❓</Text>
        </View>
        <Text style={styles.helpTitle}>Common Questions</Text>
        <Text style={styles.helpText}>
          • How do I make text bigger? Use the &quot;Text Size&quot; buttons at the top{'\n\n'}
          • How do I join activities? Tap &quot;Activities&quot; and choose what you like{'\n\n'}
          • Is LiveWell free? Yes! Completely free for all seniors{'\n\n'}
          • How do I sign out? Tap the red &quot;Sign Out&quot; button at the top
        </Text>
      </View>
    </ScrollView>
  );

  const renderContent = () => {
    switch (activeSection) {
      case 'health': return renderHealthContent();
      case 'events': return renderEventsContent();
      case 'profile': return (
        <ProfileScreen
          user={user}
          onUpdateUser={onUpdateUser}
          onLogout={onLogout}
          onBack={() => setActiveSection('home')}
        />
      );
      case 'help': return renderHelpContent();
      default: return renderHomeContent();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.leftSection}>
            <TouchableOpacity 
              style={styles.hamburgerButton}
              onPress={() => setIsMenuOpen(true)}
            >
              <Text style={styles.hamburgerIcon}>☰</Text>
            </TouchableOpacity>
            
            <View style={styles.logoContainer}>
              <View style={styles.logo}>
                <Image
                  source={require('../assets/images/Logo.png')}
                  style={styles.logoImage}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.headerText}>
                <Text style={styles.title}>LiveWell</Text>
                <Text style={styles.welcomeText}>Welcome back, {user.name}!</Text>
              </View>
            </View>
          </View>
          
          <TouchableOpacity 
            style={styles.logoutButton} 
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <FontSizeButtons />
      </View>

      <View style={styles.content}>
        {renderContent()}
      </View>

      <HamburgerMenu />

      {/* Chatbot Floater Button */}
      <TouchableOpacity 
        style={styles.chatbotButton} 
        onPress={() => {
          setShowChatbot(false); // close if open, to reset
          setTimeout(() => setShowChatbot(true), 10); // reopen after short delay to force remount
        }}
        activeOpacity={0.8}
      >
        <Image
          source={require('../assets/images/chatbot-avatar.png')}
          style={styles.chatbotAvatar}
          resizeMode="cover"
        />
      </TouchableOpacity>

      {/* Chatbot Modal */}
      <Modal
        visible={showChatbot}
        animationType="slide"
        onRequestClose={() => setShowChatbot(false)}
        transparent={false}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F6F4F0' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#eee' }}>
            <TouchableOpacity onPress={() => setShowChatbot(false)} style={{ padding: 8, marginRight: 8 }}>
              <Text style={{ fontSize: 22, color: '#22c55e', fontWeight: 'bold' }}>Close</Text>
            </TouchableOpacity>
            <Text style={{ fontSize: 20, fontWeight: '700', color: '#1A1A1A' }}>Health Companion</Text>
          </View>
          <View style={{ flex: 1 }}>
            <ChatScreen key={user.email + '-' + showChatbot} email={user.email} passkey={user.passkey} fetchTrigger={showChatbot} />
          </View>
        </SafeAreaView>
      </Modal>

    </SafeAreaView>
  );
};

export default HomeScreen;