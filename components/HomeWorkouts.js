// EnhancedWorkoutSystem.js - Complete React Native version with Dark Theme Support
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get('window');

// Research-backed exercise database
const EXERCISE_DATABASE = {
  // FRAILTY LEVEL 0 - ROBUST (Based on LIFE Study & WHO Guidelines)
  0: {
    name: "Robust Adult",
    description: "High-intensity multicomponent training",
    research: "LIFE Study (Pahor et al., 2014), WHO Physical Activity Guidelines",
    exercises: [
      {
        id: "brisk_walk",
        title: "Brisk Walking",
        description: "20-30 min brisk walk at 65-75% max heart rate",
        category: "Endurance",
        durationSec: 45,
        sets: 1,
        reps: "20-30 min",
        equipment: "None",
        icon: "🚶‍♀️",
        color: "#10b981",
        videoId: "oWnKQZyT9hY",
        intensity: "Moderate-High",
        research: "LIFE Study showed 18% reduction in major mobility disability"
      },
      {
        id: "squat_full",
        title: "Chair-Free Squats",
        description: "Full range squats, 3 sets of 12-15 reps",
        category: "Strength",
        durationSec: 60,
        sets: 3,
        reps: "12-15",
        equipment: "Body weight",
        icon: "🏋️",
        color: "#3b82f6",
        videoId: "aclHkVaku9U",
        intensity: "High",
        research: "Otago Exercise Programme - reduced falls by 35%"
      },
      {
        id: "dynamic_balance",
        title: "Dynamic Balance Walk",
        description: "Heel-to-toe walking with head movements",
        category: "Balance",
        durationSec: 40,
        sets: 2,
        reps: "20 steps",
        equipment: "None",
        icon: "🤸‍♀️",
        color: "#8b5cf6",
        videoId: "sw3WmEQMZOQ",
        intensity: "Moderate",
        research: "Sherrington et al. (2019) - Most effective balance intervention"
      },
      {
        id: "resistance_band",
        title: "Resistance Band Training",
        description: "Upper body resistance with elastic bands",
        category: "Strength",
        durationSec: 50,
        sets: 2,
        reps: "12-15",
        equipment: "Resistance band",
        icon: "💪",
        color: "#f59e0b",
        videoId: "ub9iK8ae7Go",
        intensity: "Moderate-High",
        research: "ACSM guidelines for progressive resistance training"
      }
    ]
  },

  // FRAILTY LEVEL 1 - PRE-FRAIL (Modified LIFE Study Protocol)
  1: {
    name: "Pre-frail",
    description: "Moderate-intensity progressive training",
    research: "Modified LIFE Study Protocol, Vivifrail Guidelines",
    exercises: [
      {
        id: "moderate_walk",
        title: "Moderate Walking",
        description: "15-20 min walk at comfortable pace with intervals",
        category: "Endurance",
        durationSec: 40,
        sets: 1,
        reps: "15-20 min",
        equipment: "None",
        icon: "🚶",
        color: "#10b981",
        videoId: "kLh-uczlEqQ",
        intensity: "Moderate",
        research: "Vivifrail showed 25% improvement in physical performance"
      },
      {
        id: "wall_pushup",
        title: "Wall Push-ups",
        description: "Modified push-ups against wall, 2 sets of 8-12",
        category: "Strength",
        durationSec: 45,
        sets: 2,
        reps: "8-12",
        equipment: "Wall",
        icon: "💪",
        color: "#3b82f6",
        videoId: "QM7C1pGEu2M",
        intensity: "Moderate",
        research: "ACSM resistance training guidelines for older adults"
      },
      {
        id: "single_leg_stand",
        title: "Single Leg Stand",
        description: "Balance on one leg, progress to eyes closed",
        category: "Balance",
        durationSec: 35,
        sets: 3,
        reps: "30 sec each",
        equipment: "Chair nearby",
        icon: "🦵",
        color: "#8b5cf6",
        videoId: "5IWlrOp8jJU",
        intensity: "Moderate",
        research: "Berg Balance Scale - predictor of fall risk"
      }
    ]
  },

  // FRAILTY LEVEL 2 - MILD FRAILTY (Otago Exercise Programme)
  2: {
    name: "Mild Frailty",
    description: "Structured balance and strength program",
    research: "Otago Exercise Programme (Campbell et al., 1997)",
    exercises: [
      {
        id: "sit_to_stand",
        title: "Sit-to-Stand",
        description: "Chair rises, 2 sets of 8-10 reps, use arms if needed",
        category: "Strength",
        durationSec: 45,
        sets: 2,
        reps: "8-10",
        equipment: "Sturdy chair",
        icon: "🪑",
        color: "#f59e0b",
        videoId: "ITv-_BkcrD0",
        intensity: "Low-Moderate",
        research: "Otago Programme - 35% reduction in falls, 40% reduction in injuries"
      },
      {
        id: "heel_toe_walk",
        title: "Heel-to-Toe Walking",
        description: "Walk in straight line, heel touching toe",
        category: "Balance",
        durationSec: 40,
        sets: 2,
        reps: "10 steps",
        equipment: "Wall support",
        icon: "👣",
        color: "#8b5cf6",
        videoId: "z_GKdFf3qv4",
        intensity: "Low",
        research: "Proven effective in Otago RCT with 233 participants"
      },
      {
        id: "ankle_pump",
        title: "Ankle Pumps",
        description: "Flex and point feet to improve circulation",
        category: "Flexibility",
        durationSec: 30,
        sets: 2,
        reps: "15 each",
        equipment: "Chair",
        icon: "🦶",
        color: "#06b6d4",
        videoId: "KxfFzSOAT7g",
        intensity: "Low",
        research: "Included in evidence-based fall prevention programs"
      }
    ]
  },

  // FRAILTY LEVEL 3 - MODERATE FRAILTY (Chair-based exercises)
  3: {
    name: "Moderate Frailty",
    description: "Chair-supported functional exercises",
    research: "Vivifrail Multicomponent Program, CDC Guidelines",
    exercises: [
      {
        id: "sit_to_stand",
        title: "Sit-to-Stand",
        description: "Chair rises, 2 sets of 8-10 reps, use arms if needed",
        category: "Strength",
        durationSec: 45,
        sets: 2,
        reps: "8-10",
        equipment: "Sturdy chair",
        icon: "🪑",
        color: "#f59e0b",
        videoId: "ITv-_BkcrD0",
        intensity: "Low-Moderate",
        research: "Otago Programme - 35% reduction in falls, 40% reduction in injuries"
      },
      {
        id: "seated_march",
        title: "Seated Marching",
        description: "March in place while seated, maintain posture",
        category: "Endurance",
        durationSec: 35,
        sets: 2,
        reps: "30 sec",
        equipment: "Chair",
        icon: "🪑",
        color: "#6366f1",
        videoId: "uoRVJBDEX60",
        intensity: "Low",
        research: "Maintains lower limb strength in frail populations"
      },
      {
        id: "seated_balance",
        title: "Seated Balance Reach",
        description: "Reach forward and to sides while seated",
        category: "Balance",
        durationSec: 30,
        sets: 2,
        reps: "8 each direction",
        equipment: "Chair",
        icon: "🤲",
        color: "#8b5cf6",
        videoId: "DWmGArQBtFI",
        intensity: "Low",
        research: "Functional Reach Test - validated fall risk assessment"
      }
    ]
  },

  // FRAILTY LEVEL 4 - MODERATELY SEVERE FRAILTY
  4: {
    name: "Moderately Severe Frailty",
    description: "Gentle seated and bed exercises",
    research: "Frail elderly exercise guidelines (Cadore et al., 2013)",
    exercises: [
      {
        id: "seated_arm_raise",
        title: "Seated Arm Raises",
        description: "Gentle arm movements to maintain mobility",
        category: "Flexibility",
        durationSec: 30,
        sets: 1,
        reps: "8-10",
        equipment: "Chair",
        icon: "🙋‍♀️",
        color: "#ef4444",
        videoId: "u4jln4rpZ0w",
        intensity: "Very Low",
        research: "Maintains joint mobility in frail elderly (Cadore et al.)"
      },
      {
        id: "ankle_circles",
        title: "Seated Ankle Circles",
        description: "Rotate ankles to maintain circulation",
        category: "Flexibility",
        durationSec: 25,
        sets: 1,
        reps: "10 each direction",
        equipment: "Chair",
        icon: "⭕",
        color: "#06b6d4",
        videoId: "QYT0WAbZs-U",
        intensity: "Very Low",
        research: "Prevents deep vein thrombosis in sedentary adults"
      },
      {
        id: "deep_breathing",
        title: "Deep Breathing",
        description: "Diaphragmatic breathing for relaxation",
        category: "Endurance",
        durationSec: 45,
        sets: 1,
        reps: "5-8 breaths",
        equipment: "None",
        icon: "🫁",
        color: "#10b981",
        videoId: "WOjhzTx6i98",
        intensity: "Very Low",
        research: "Improves respiratory function in frail elderly"
      }
    ]
  },

  // FRAILTY LEVEL 5 - SEVERE FRAILTY
  5: {
    name: "Severe Frailty",
    description: "Passive range of motion and minimal resistance",
    research: "Palliative care exercise guidelines, Bedridden patient protocols",
    exercises: [
      {
        id: "passive_arm_movement",
        title: "Gentle Arm Movement",
        description: "Slow, gentle arm movements with caregiver help if needed",
        category: "Flexibility",
        durationSec: 20,
        sets: 1,
        reps: "5-8",
        equipment: "Bed/Chair",
        icon: "🤲",
        color: "#ef4444",
        videoId: "Kb8QEiBDiT4",
        intensity: "Minimal",
        research: "Prevents contractures in bedridden patients"
      },
      {
        id: "finger_exercises",
        title: "Finger Flexion",
        description: "Open and close hands gently",
        category: "Flexibility",
        durationSec: 15,
        sets: 1,
        reps: "8-10",
        equipment: "None",
        icon: "👋",
        color: "#8b5cf6",
        videoId: "pNYwjyB2yAo",
        intensity: "Minimal",
        research: "Maintains hand function in severe frailty"
      },
      {
        id: "assisted_breathing",
        title: "Assisted Deep Breathing",
        description: "Gentle breathing with caregiver guidance",
        category: "Endurance",
        durationSec: 30,
        sets: 1,
        reps: "3-5 breaths",
        equipment: "None",
        icon: "💨",
        color: "#10b981",
        videoId: "DbDoBzGY3vo",
        intensity: "Minimal",
        research: "Maintains respiratory capacity in end-stage frailty"
      }
    ]
  }
};

// Monthly progression plans
const MONTHLY_PLANS = {
  0: {
    week1: { frequency: "5 days", duration: "20-25 min", intensity: "Moderate" },
    week2: { frequency: "5 days", duration: "25-30 min", intensity: "Moderate-High" },
    week3: { frequency: "6 days", duration: "30-35 min", intensity: "High" },
    week4: { frequency: "5 days", duration: "25-30 min", intensity: "Moderate" }
  },
  1: {
    week1: { frequency: "4 days", duration: "15-20 min", intensity: "Low-Moderate" },
    week2: { frequency: "4 days", duration: "20-25 min", intensity: "Moderate" },
    week3: { frequency: "5 days", duration: "25-30 min", intensity: "Moderate" },
    week4: { frequency: "4 days", duration: "20-25 min", intensity: "Low-Moderate" }
  },
  2: {
    week1: { frequency: "3 days", duration: "10-15 min", intensity: "Low" },
    week2: { frequency: "3 days", duration: "15-20 min", intensity: "Low-Moderate" },
    week3: { frequency: "4 days", duration: "20-25 min", intensity: "Moderate" },
    week4: { frequency: "3 days", duration: "15-20 min", intensity: "Low" }
  },
  3: {
    week1: { frequency: "3 days", duration: "8-12 min", intensity: "Very Low" },
    week2: { frequency: "3 days", duration: "12-15 min", intensity: "Low" },
    week3: { frequency: "3 days", duration: "15-18 min", intensity: "Low" },
    week4: { frequency: "3 days", duration: "12-15 min", intensity: "Very Low" }
  },
  4: {
    week1: { frequency: "Daily", duration: "5-8 min", intensity: "Minimal" },
    week2: { frequency: "Daily", duration: "8-10 min", intensity: "Very Low" },
    week3: { frequency: "Daily", duration: "10-12 min", intensity: "Very Low" },
    week4: { frequency: "Daily", duration: "8-10 min", intensity: "Minimal" }
  },
  5: {
    week1: { frequency: "Daily", duration: "3-5 min", intensity: "Minimal" },
    week2: { frequency: "Daily", duration: "5-7 min", intensity: "Minimal" },
    week3: { frequency: "Daily", duration: "5-7 min", intensity: "Minimal" },
    week4: { frequency: "Daily", duration: "3-5 min", intensity: "Minimal" }
  }
};

const EnhancedWorkoutSystem = ({ frailtyLevel = 2, userName = "User", isDarkTheme = false }) => {
  const [currentWorkout, setCurrentWorkout] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [currentWeek, setCurrentWeek] = useState(1);
  const [activeTab, setActiveTab] = useState("exercises");
  const [completedToday, setCompletedToday] = useState([]);
  const progress = useRef(new Animated.Value(0)).current;

  // Theme colors
  const theme = {
    background: isDarkTheme ? '#1a1a1a' : '#f8fafc',
    cardBackground: isDarkTheme ? '#2d2d2d' : '#ffffff',
    textPrimary: isDarkTheme ? '#ffffff' : '#1a202c',
    textSecondary: isDarkTheme ? '#b0b0b0' : '#64748b',
    textTertiary: isDarkTheme ? '#888888' : '#1a202c',
    border: isDarkTheme ? '#404040' : '#e2e8f0',
    borderLight: isDarkTheme ? '#333333' : '#f1f5f9',
    shadow: isDarkTheme ? 0.3 : 0.1,
  };

  const currentLevel = EXERCISE_DATABASE[frailtyLevel] || EXERCISE_DATABASE[2];
  const monthlyPlan = MONTHLY_PLANS[frailtyLevel] || MONTHLY_PLANS[2];

  // Start workout
  const startWorkout = (workout) => {
    setCurrentWorkout(workout);
    setTimeLeft(workout.durationSec);
    setIsRunning(true);
    
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: workout.durationSec * 1000,
      useNativeDriver: false,
    }).start();
  };

  // Timer effect
  useEffect(() => {
    let timer;
    if (isRunning && timeLeft > 0) {
      timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      if (currentWorkout && !completedToday.includes(currentWorkout.id)) {
        setCompletedToday([...completedToday, currentWorkout.id]);
        Alert.alert("Great Job!", `You completed ${currentWorkout.title}!`, [
          { text: "Continue", onPress: () => setCurrentWorkout(null) }
        ]);
      }
    }
    return () => clearTimeout(timer);
  }, [timeLeft, isRunning, currentWorkout, completedToday]);

  const stopWorkout = () => {
    setCurrentWorkout(null);
    setIsRunning(false);
    progress.setValue(0);
  };

  const pauseWorkout = () => {
    setIsRunning(false);
  };

  const resumeWorkout = () => {
    setIsRunning(true);
  };

  const openVideo = (videoId) => {
    Linking.openURL(`https://www.youtube.com/watch?v=${videoId}`);
  };

  const getFrailtyColor = (level) => {
    const colors = {
      0: "#10b981", 1: "#3b82f6", 2: "#f59e0b", 
      3: "#8b5cf6", 4: "#ef4444", 5: "#6b7280"
    };
    return colors[level] || "#f59e0b";
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    
    scrollContainer: {
      flex: 1,
    },
    
    // Header Styles
    header: {
      backgroundColor: theme.cardBackground,
      padding: 20,
      alignItems: "center",
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      marginBottom: 16,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: theme.shadow,
      shadowRadius: 4,
      elevation: 3,
    },
    title: {
      fontSize: 24,
      fontWeight: "700",
      color: theme.textPrimary,
      marginBottom: 8,
      textAlign: "center",
    },
    frailtyBadge: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      marginBottom: 8,
    },
    frailtyBadgeText: {
      color: "#ffffff",
      fontSize: 14,
      fontWeight: "600",
    },
    subtitle: {
      fontSize: 16,
      color: theme.textSecondary,
      textAlign: "center",
      marginBottom: 8,
      maxWidth: width - 40,
    },
    researchBadge: {
      backgroundColor: isDarkTheme ? '#1a3a2a' : '#f0fdf4',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
    },
    researchBadgeText: {
      fontSize: 12,
      color: isDarkTheme ? '#86efac' : '#1e40af',
      fontWeight: "500",
    },

    // Tab Navigation
    tabNavigation: {
      backgroundColor: theme.cardBackground,
      flexDirection: "row",
      marginHorizontal: 16,
      borderRadius: 12,
      padding: 4,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: theme.shadow,
      shadowRadius: 4,
      elevation: 3,
      marginBottom: 16,
    },
    tabButton: {
      flex: 1,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: 8,
      alignItems: "center",
    },
    tabButtonActive: {
      backgroundColor: "#3b82f6",
    },
    tabButtonText: {
      fontSize: 12,
      fontWeight: "500",
      color: theme.textSecondary,
      textAlign: "center",
    },
    tabButtonTextActive: {
      color: "#ffffff",
    },

    // Tab Content
    tabContent: {
      paddingHorizontal: 16,
    },
    tabTitle: {
      fontSize: 20,
      fontWeight: "700",
      color: theme.textPrimary,
      textAlign: "center",
      marginBottom: 20,
    },

    // Progress Card
    progressCard: {
      backgroundColor: theme.cardBackground,
      borderRadius: 16,
      padding: 20,
      marginBottom: 20,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: theme.shadow,
      shadowRadius: 4,
      elevation: 3,
    },
    progressTitle: {
      fontSize: 18,
      fontWeight: "600",
      color: theme.textPrimary,
      textAlign: "center",
      marginBottom: 16,
    },
    progressStats: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 40,
    },
    progressStat: {
      alignItems: "center",
    },
    progressNumber: {
      fontSize: 32,
      fontWeight: "700",
      marginBottom: 4,
    },
    progressLabel: {
      fontSize: 14,
      color: theme.textSecondary,
    },

    // Exercise Cards
    exerciseCard: {
      backgroundColor: theme.cardBackground,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
      borderWidth: 2,
      borderColor: theme.border,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: theme.shadow,
      shadowRadius: 4,
      elevation: 3,
    },
    exerciseCardCompleted: {
      borderColor: "#22c55e",
      backgroundColor: isDarkTheme ? '#1a3a2a' : '#f0fdf4',
    },
    exerciseHeader: {
      flexDirection: "row",
      marginBottom: 16,
    },
    exerciseIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      justifyContent: "center",
      alignItems: "center",
      marginRight: 16,
    },
    exerciseIconText: {
      fontSize: 24,
    },
    exerciseInfo: {
      flex: 1,
    },
    exerciseTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 8,
    },
    exerciseTitle: {
      fontSize: 18,
      fontWeight: "700",
      color: theme.textPrimary,
      flex: 1,
    },
    completedBadge: {
      backgroundColor: isDarkTheme ? '#166534' : '#dcfce7',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    completedBadgeText: {
      fontSize: 10,
      color: isDarkTheme ? '#86efac' : '#166534',
      fontWeight: "600",
    },
    exerciseDescription: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 12,
      lineHeight: 20,
    },
    exerciseTags: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    tag: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
    },
    categoryTag: {
      backgroundColor: isDarkTheme ? '#1a3a2a' : '#f0fdf4',
    },
    intensityTag: {
      backgroundColor: isDarkTheme ? '#3a2a1a' : '#fed7aa',
    },
    setsTag: {
      backgroundColor: isDarkTheme ? '#2a1a3a' : '#e9d5ff',
    },
    tagText: {
      fontSize: 10,
      fontWeight: "600",
      color: theme.textPrimary,
    },
    exerciseActions: {
      flexDirection: "row",
      gap: 12,
    },
    actionButton: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
      gap: 8,
    },
    startButton: {
      backgroundColor: "#3b82f6",
    },
    videoButton: {
      backgroundColor: "#ef4444",
    },
    buttonText: {
      color: "#ffffff",
      fontSize: 14,
      fontWeight: "600",
    },

    // Monthly Plan Styles
    weekSelector: {
      flexDirection: "row",
      justifyContent: "center",
      marginBottom: 24,
      gap: 8,
    },
    weekButton: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 8,
      backgroundColor: theme.borderLight,
    },
    weekButtonActive: {
      backgroundColor: "#3b82f6",
    },
    weekButtonText: {
      fontSize: 14,
      fontWeight: "500",
      color: theme.textSecondary,
    },
    weekButtonTextActive: {
      color: "#ffffff",
    },
    planGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 12,
      marginBottom: 24,
    },
    planCard: {
      flex: 1,
      minWidth: (width - 56) / 3,
      backgroundColor: theme.cardBackground,
      padding: 16,
      borderRadius: 12,
      alignItems: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: theme.shadow,
      shadowRadius: 4,
      elevation: 3,
    },
    planCardIcon: {
      fontSize: 24,
      marginBottom: 8,
    },
    planCardLabel: {
      fontSize: 12,
      color: theme.textSecondary,
      marginBottom: 4,
      textAlign: "center",
    },
    planCardValue: {
      fontSize: 16,
      fontWeight: "700",
      color: theme.textPrimary,
      textAlign: "center",
    },

    // Safety Notice
    safetyNotice: {
      backgroundColor: isDarkTheme ? '#3a2a1a' : '#fef3c7',
      borderLeftWidth: 4,
      borderLeftColor: "#f59e0b",
      padding: 16,
      borderRadius: 8,
      flexDirection: "row",
      alignItems: "flex-start",
    },
    safetyIconContainer: {
      marginRight: 12,
      marginTop: 2,
    },
    safetyText: {
      flex: 1,
      fontSize: 14,
      color: isDarkTheme ? '#fcd34d' : '#92400e',
      lineHeight: 20,
    },
    safetyBold: {
      fontWeight: "700",
    },

    // Research Styles
    researchIntro: {
      borderLeftWidth: 4,
      borderLeftColor: "#3b82f6",
      paddingLeft: 16,
      marginBottom: 24,
    },
    researchIntroTitle: {
      fontSize: 18,
      fontWeight: "600",
      color: isDarkTheme ? '#93c5fd' : '#1e40af',
      marginBottom: 8,
    },
    researchIntroText: {
      fontSize: 14,
      color: theme.textPrimary,
      lineHeight: 20,
    },
    researchCard: {
      backgroundColor: theme.borderLight,
      padding: 16,
      borderRadius: 12,
      marginBottom: 16,
    },
    researchCardHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 8,
    },
    researchExerciseIcon: {
      fontSize: 20,
      marginRight: 12,
    },
    researchExerciseTitle: {
      fontSize: 16,
      fontWeight: "600",
      color: theme.textPrimary,
    },
    researchText: {
      fontSize: 12,
      color: theme.textSecondary,
      fontStyle: "italic",
      lineHeight: 18,
    },
    keyStudies: {
      backgroundColor: isDarkTheme ? '#1a2a3a' : '#eff6ff',
      padding: 16,
      borderRadius: 12,
      marginTop: 8,
    },
    keyStudiesTitle: {
      fontSize: 16,
      fontWeight: "600",
      color: isDarkTheme ? '#93c5fd' : '#1e40af',
      marginBottom: 12,
    },
    studyItem: {
      fontSize: 14,
      color: theme.textPrimary,
      lineHeight: 20,
      marginBottom: 8,
    },
    studyBold: {
      fontWeight: "700",
    },

    // Weekly Summary  
    weeklySummary: {
      backgroundColor: theme.cardBackground,
      padding: 16,
      marginTop: 20,
      marginHorizontal: 16,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.border,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: theme.shadow,
      shadowRadius: 4,
      elevation: 3,
    },
    weeklySummaryTitle: {
      fontSize: 16,
      fontWeight: "600",
      color: theme.textPrimary,
      textAlign: "center",
      marginBottom: 12,
    },
    summaryGrid: {
      flexDirection: "row",
      justifyContent: "space-around",
    },
    summaryItem: {
      alignItems: "center",
    },
    summaryNumber: {
      fontSize: 20,
      fontWeight: "700",
      marginBottom: 4,
    },
    summaryLabel: {
      fontSize: 12,
      color: theme.textSecondary,
      textAlign: "center",
    },

    // Modal Styles
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.6)",
      justifyContent: "center",
      alignItems: "center",
      padding: 20,
    },
    modalContainer: {
      backgroundColor: theme.cardBackground,
      borderRadius: 20,
      padding: 24,
      width: "100%",
      maxWidth: 400,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.3,
      shadowRadius: 20,
      elevation: 20,
    },
    modalHeader: {
      alignItems: "center",
      marginBottom: 24,
    },
    modalIcon: {
      width: 80,
      height: 80,
      borderRadius: 40,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 16,
    },
    modalIconText: {
      fontSize: 40,
    },
    modalTitle: {
      fontSize: 24,
      fontWeight: "700",
      color: theme.textPrimary,
      textAlign: "center",
      marginBottom: 8,
    },
    modalDescription: {
      fontSize: 14,
      color: theme.textSecondary,
      textAlign: "center",
      lineHeight: 20,
      marginBottom: 16,
    },
    exerciseDetails: {
      backgroundColor: theme.borderLight,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      width: "100%",
    },
    detailItem: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 8,
      flex: 0.5,
    },
    detailItemFull: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 8,
    },
    detailLabel: {
      fontSize: 14,
      fontWeight: "500",
      color: theme.textSecondary,
    },
    detailValue: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.textPrimary,
    },
    youtubeButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.cardBackground,
      borderWidth: 1,
      borderColor: "#ef4444",
      paddingVertical: 12,
      paddingHorizontal: 20,
      borderRadius: 12,
      marginBottom: 16,
      gap: 8,
    },
    youtubeButtonText: {
      fontSize: 16,
      fontWeight: "600",
      color: "#ef4444",
    },

    // Timer Styles
    timerContainer: {
      alignItems: "center",
      marginBottom: 24,
    },
    timerText: {
      fontSize: 48,
      fontWeight: "700",
      color: theme.textPrimary,
      marginBottom: 8,
    },
    timerStatus: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 16,
    },
    progressBarContainer: {
      width: "100%",
      height: 8,
      backgroundColor: theme.border,
      borderRadius: 4,
      overflow: "hidden",
    },
    progressBar: {
      height: "100%",
      borderRadius: 4,
    },

    // Control Buttons
    controlButtons: {
      flexDirection: "row",
      gap: 12,
      marginBottom: 16,
    },
    controlButton: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
      gap: 8,
    },
    startControlButton: {
      backgroundColor: "#22c55e",
    },
    pauseControlButton: {
      backgroundColor: "#f59e0b",
    },
    resumeControlButton: {
      backgroundColor: "#3b82f6",
    },
    stopControlButton: {
      backgroundColor: "#ef4444",
    },
    controlButtonText: {
      color: "#ffffff",
      fontSize: 16,
      fontWeight: "600",
    },

    // Safety Reminder in Modal
    safetyReminder: {
      backgroundColor: isDarkTheme ? '#3a2a1a' : '#fef3c7',
      borderWidth: 1,
      borderColor: isDarkTheme ? '#78350f' : '#fde68a',
      borderRadius: 8,
      padding: 12,
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 8,
    },
    safetyReminderText: {
      flex: 1,
      fontSize: 12,
      color: isDarkTheme ? '#fcd34d' : '#92400e',
      lineHeight: 16,
    },
    safetyReminderBold: {
      fontWeight: "700",
    },
  });

  const renderExercises = () => (
    <View>
      {/* Progress Summary */}
      <View style={styles.progressCard}>
        <Text style={styles.progressTitle}>Today's Progress</Text>
        <View style={styles.progressStats}>
          <View style={styles.progressStat}>
            <Text style={[styles.progressNumber, {color: "#22c55e"}]}>
              {completedToday.length}
            </Text>
            <Text style={styles.progressLabel}>Completed</Text>
          </View>
          <View style={styles.progressStat}>
            <Text style={[styles.progressNumber, {color: "#3b82f6"}]}>
              {currentLevel.exercises.length}
            </Text>
            <Text style={styles.progressLabel}>Total</Text>
          </View>
        </View>
      </View>

      {/* Exercise Cards */}
      {currentLevel.exercises.map((workout) => (
        <View 
          key={workout.id}
          style={[
            styles.exerciseCard,
            completedToday.includes(workout.id) && styles.exerciseCardCompleted
          ]}
        >
          <View style={styles.exerciseHeader}>
            <View style={[styles.exerciseIcon, {backgroundColor: `${workout.color}20`}]}>
              <Text style={styles.exerciseIconText}>{workout.icon}</Text>
            </View>
            <View style={styles.exerciseInfo}>
              <View style={styles.exerciseTitleRow}>
                <Text style={styles.exerciseTitle}>{workout.title}</Text>
                {completedToday.includes(workout.id) && (
                  <View style={styles.completedBadge}>
                    <Text style={styles.completedBadgeText}>✓ Completed</Text>
                  </View>
                )}
              </View>
              <Text style={styles.exerciseDescription}>{workout.description}</Text>
              <View style={styles.exerciseTags}>
                <View style={[styles.tag, styles.categoryTag]}>
                  <Text style={styles.tagText}>{workout.category}</Text>
                </View>
                <View style={[styles.tag, styles.intensityTag]}>
                  <Text style={styles.tagText}>{workout.intensity}</Text>
                </View>
                <View style={[styles.tag, styles.setsTag]}>
                  <Text style={styles.tagText}>{workout.sets} × {workout.reps}</Text>
                </View>
              </View>
            </View>
          </View>
          <View style={styles.exerciseActions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.startButton]}
              onPress={() => startWorkout(workout)}
            >
              <Ionicons name="play" size={16} color="#fff" />
              <Text style={styles.buttonText}>Start</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.videoButton]}
              onPress={() => openVideo(workout.videoId)}
            >
              <Ionicons name="logo-youtube" size={16} color="#fff" />
              <Text style={styles.buttonText}>Video</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </View>
  );

  const renderMonthlyPlan = () => (
    <View>
      <Text style={styles.tabTitle}>📅 Monthly Exercise Plan</Text>
      
      {/* Week Selector */}
      <View style={styles.weekSelector}>
        {[1, 2, 3, 4].map((week) => (
          <TouchableOpacity
            key={week}
            style={[
              styles.weekButton,
              currentWeek === week && styles.weekButtonActive
            ]}
            onPress={() => setCurrentWeek(week)}
          >
            <Text style={[
              styles.weekButtonText,
              currentWeek === week && styles.weekButtonTextActive
            ]}>
              Week {week}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Plan Details */}
      <View style={styles.planGrid}>
        {Object.entries(monthlyPlan[`week${currentWeek}`]).map(([key, value]) => (
          <View key={key} style={styles.planCard}>
            <Text style={styles.planCardIcon}>
              {key === 'frequency' ? '📊' : key === 'duration' ? '⏱️' : '🎯'}
            </Text>
            <Text style={styles.planCardLabel}>
              {key === 'frequency' ? 'Frequency' : 
               key === 'duration' ? 'Duration' : 'Intensity'}
            </Text>
            <Text style={styles.planCardValue}>{value}</Text>
          </View>
        ))}
      </View>

      {/* Safety Notice */}
      <View style={styles.safetyNotice}>
        <View style={styles.safetyIconContainer}>
          <Ionicons name="warning" size={20} color="#f59e0b" />
        </View>
        <Text style={styles.safetyText}>
          <Text style={styles.safetyBold}>Safety Note:</Text> Always consult with your healthcare provider before starting any exercise program. Stop immediately if you experience pain, dizziness, or shortness of breath.
        </Text>
      </View>
    </View>
  );

  const renderResearch = () => (
    <View>
      <Text style={styles.tabTitle}>📖 Research Foundation</Text>
      
      <View style={styles.researchIntro}>
        <Text style={styles.researchIntroTitle}>Evidence Base</Text>
        <Text style={styles.researchIntroText}>
          This exercise program is based on peer-reviewed research and established clinical guidelines:
        </Text>
      </View>

      {currentLevel.exercises.map((exercise, index) => (
        <View key={index} style={styles.researchCard}>
          <View style={styles.researchCardHeader}>
            <Text style={styles.researchExerciseIcon}>{exercise.icon}</Text>
            <Text style={styles.researchExerciseTitle}>{exercise.title}</Text>
          </View>
          <Text style={styles.researchText}>
            📚 Research: {exercise.research}
          </Text>
        </View>
      ))}

      <View style={styles.keyStudies}>
        <Text style={styles.keyStudiesTitle}>Key Studies:</Text>
        <Text style={styles.studyItem}>
          • <Text style={styles.studyBold}>LIFE Study (2014):</Text> Physical Activity Program reduced major mobility disability by 18%
        </Text>
        <Text style={styles.studyItem}>
          • <Text style={styles.studyBold}>Otago Exercise Programme:</Text> 35% reduction in falls, 40% reduction in fall injuries
        </Text>
        <Text style={styles.studyItem}>
          • <Text style={styles.studyBold}>Vivifrail (2017):</Text> Multicomponent training improved physical performance by 25%
        </Text>
        <Text style={styles.studyItem}>
          • <Text style={styles.studyBold}>Cochrane Reviews:</Text> Exercise programs reduce fall rates by 23% in community-dwelling older adults
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Single ScrollView for entire content */}
      <ScrollView 
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* Header - now inside ScrollView */}
        <View style={styles.header}>
          <Text style={styles.title}>🏋️‍♀️ Personalized Exercise Program</Text>
          <View style={[
            styles.frailtyBadge,
            {backgroundColor: getFrailtyColor(frailtyLevel)}
          ]}>
            <Text style={styles.frailtyBadgeText}>
              Frailty Level {frailtyLevel}: {currentLevel.name}
            </Text>
          </View>
          <Text style={styles.subtitle}>{currentLevel.description}</Text>
          <View style={styles.researchBadge}>
            <Text style={styles.researchBadgeText}>
              📚 Based on: {currentLevel.research}
            </Text>
          </View>
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabNavigation}>
          {[
            {key: 'exercises', label: '💪 Today\'s Exercises'},
            {key: 'monthly-plan', label: '📅 Monthly Plan'},
            {key: 'research', label: '📖 Research'}
          ].map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.tabButton,
                activeTab === tab.key && styles.tabButtonActive
              ]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text style={[
                styles.tabButtonText,
                activeTab === tab.key && styles.tabButtonTextActive
              ]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab Content */}
        <View style={styles.tabContent}>
          {activeTab === 'exercises' && renderExercises()}
          {activeTab === 'monthly-plan' && renderMonthlyPlan()}
          {activeTab === 'research' && renderResearch()}
        </View>

        {/* Weekly Summary Footer */}
        <View style={styles.weeklySummary}>
          <Text style={styles.weeklySummaryTitle}>📊 Weekly Exercise Summary</Text>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryNumber, {color: "#22c55e"}]}>
                {completedToday.length * 7}
              </Text>
              <Text style={styles.summaryLabel}>This Week</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryNumber, {color: "#3b82f6"}]}>
                {monthlyPlan.week1.frequency}
              </Text>
              <Text style={styles.summaryLabel}>Frequency</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryNumber, {color: "#8b5cf6"}]}>
                {monthlyPlan.week1.duration}
              </Text>
              <Text style={styles.summaryLabel}>Duration</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryNumber, {color: "#f59e0b"}]}>
                {monthlyPlan.week1.intensity}
              </Text>
              <Text style={styles.summaryLabel}>Intensity</Text>
            </View>
          </View>
        </View>

        {/* Add some bottom padding for better scrolling */}
        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Workout Modal - stays outside ScrollView */}
      <Modal visible={!!currentWorkout} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <View style={[
                styles.modalIcon,
                {backgroundColor: `${currentWorkout?.color}20`}
              ]}>
                <Text style={styles.modalIconText}>{currentWorkout?.icon}</Text>
              </View>
              <Text style={styles.modalTitle}>{currentWorkout?.title}</Text>
              <Text style={styles.modalDescription}>{currentWorkout?.description}</Text>
              
              {/* Exercise Details */}
              <View style={styles.exerciseDetails}>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Sets:</Text>
                  <Text style={styles.detailValue}>{currentWorkout?.sets}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Reps:</Text>
                  <Text style={styles.detailValue}>{currentWorkout?.reps}</Text>
                </View>
                <View style={styles.detailItemFull}>
                  <Text style={styles.detailLabel}>Equipment:</Text>
                  <Text style={styles.detailValue}>{currentWorkout?.equipment}</Text>
                </View>
              </View>

              {/* YouTube Button */}
              <TouchableOpacity
                style={styles.youtubeButton}
                onPress={() => openVideo(currentWorkout?.videoId)}
              >
                <Ionicons name="logo-youtube" size={24} color="#ef4444" />
                <Text style={styles.youtubeButtonText}>Watch Tutorial</Text>
              </TouchableOpacity>
            </View>

            {/* Timer Display */}
            <View style={styles.timerContainer}>
              <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
              <Text style={styles.timerStatus}>
                {isRunning ? "Exercise in progress..." : "Ready to start"}
              </Text>
              
              {/* Progress Bar */}
              <View style={styles.progressBarContainer}>
                <Animated.View
                  style={[
                    styles.progressBar,
                    {
                      width: progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: ["0%", "100%"],
                      }),
                      backgroundColor: currentWorkout?.color
                    }
                  ]}
                />
              </View>
            </View>

            {/* Control Buttons */}
            <View style={styles.controlButtons}>
              {!isRunning && timeLeft === currentWorkout?.durationSec ? (
                <TouchableOpacity
                  style={[styles.controlButton, styles.startControlButton]}
                  onPress={resumeWorkout}
                >
                  <Ionicons name="play" size={20} color="#fff" />
                  <Text style={styles.controlButtonText}>Start Exercise</Text>
                </TouchableOpacity>
              ) : isRunning ? (
                <TouchableOpacity
                  style={[styles.controlButton, styles.pauseControlButton]}
                  onPress={pauseWorkout}
                >
                  <Ionicons name="pause" size={20} color="#fff" />
                  <Text style={styles.controlButtonText}>Pause</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.controlButton, styles.resumeControlButton]}
                  onPress={resumeWorkout}
                >
                  <Ionicons name="play" size={20} color="#fff" />
                  <Text style={styles.controlButtonText}>Resume</Text>
                </TouchableOpacity>
              )}
              
              <TouchableOpacity
                style={[styles.controlButton, styles.stopControlButton]}
                onPress={stopWorkout}
              >
                <Ionicons name="stop" size={20} color="#fff" />
                <Text style={styles.controlButtonText}>Stop</Text>
              </TouchableOpacity>
            </View>

            {/* Safety Reminder */}
            <View style={styles.safetyReminder}>
              <Ionicons name="warning" size={16} color="#f59e0b" />
              <Text style={styles.safetyReminderText}>
                <Text style={styles.safetyReminderBold}>Safety First:</Text> Stop immediately if you feel pain, dizziness, or unusual shortness of breath. Listen to your body.
              </Text>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default EnhancedWorkoutSystem;