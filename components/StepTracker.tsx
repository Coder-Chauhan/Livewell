import { Pedometer } from "expo-sensors";
import React, { useEffect, useRef, useState } from "react";
import { Alert, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const StepTracker = () => {
  const [isPedometerAvailable, setIsPedometerAvailable] = useState("checking");
  const [todaySteps, setTodaySteps] = useState(0);
  const [liveSteps, setLiveSteps] = useState(0);
  const [dailyGoal] = useState(6000);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const subscriptionRef = useRef<{ remove: () => void } | null>(null);
  const mountedRef = useRef(true);
  const baseStepsRef = useRef(0);
  const lastKnownStepsRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;

    const initializePedometer = async () => {
      try {
        // Web platform - demo mode only
        if (Platform.OS === "web") {
          if (mountedRef.current) {
            setIsPedometerAvailable("unavailable");
            setIsLoading(false);
            setTodaySteps(4250);
          }
          return;
        }

        console.log("Initializing pedometer for mobile device...");

        // Check if pedometer is available
        const isAvailable = await Pedometer.isAvailableAsync();
        console.log("Pedometer available:", isAvailable);
        
        if (!mountedRef.current) return;

        if (!isAvailable) {
          setIsPedometerAvailable("unavailable");
          setError("Pedometer not available on this device");
          setIsLoading(false);
          return;
        }

        // Check Android version compatibility
        if (Platform.OS === 'android' && Platform.Version < 19) {
          setError("Step counting requires Android 4.4 or newer");
          setIsLoading(false);
          return;
        }

        setIsPedometerAvailable("available");

        // Platform-specific initialization
        if (Platform.OS === 'ios') {
          // iOS supports historical data
          await initializeWithHistoricalData();
        } else {
          // Android - start with live tracking only
          await initializeAndroidTracking();
        }

      } catch (err) {
        console.error("Pedometer initialization error:", err);
        if (mountedRef.current) {
          setError(err instanceof Error ? err.message : String(err));
          setIsPedometerAvailable("error");
        }
      } finally {
        if (mountedRef.current) {
          setIsLoading(false);
        }
      }
    };

    const initializeWithHistoricalData = async () => {
      // Get today's steps from midnight to now (iOS only)
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
      
      console.log("Getting steps from", startOfDay, "to", now);

      try {
        // Get historical steps for today
        const pastStepCountResult = await Pedometer.getStepCountAsync(startOfDay, now);
        console.log("Historical steps for today:", pastStepCountResult.steps);
        
        if (mountedRef.current) {
          baseStepsRef.current = pastStepCountResult.steps;
          lastKnownStepsRef.current = pastStepCountResult.steps;
          setTodaySteps(pastStepCountResult.steps);
        }

        // Start watching for new steps
        await startLiveTracking();

      } catch (stepError) {
        console.error("Error getting step count:", stepError);
        if (mountedRef.current) {
          setError("Unable to access step data. Check permissions in device settings.");
          // Still try to set up live tracking even if historical data fails
          await startLiveTracking();
        }
      }
    };

    const initializeAndroidTracking = async () => {
      console.log("Initializing Android step tracking (live tracking only)");
      
      if (mountedRef.current) {
        // On Android, we start from 0 and only count new steps
        setTodaySteps(0);
        // setError("Android: Only counting steps from when app started");
      }

      // Start live tracking immediately
      await startLiveTracking();
    };

    const startLiveTracking = async () => {
      try {
        console.log("Starting real-time step tracking...");
        subscriptionRef.current = Pedometer.watchStepCount((result) => {
          console.log("🚶 PEDOMETER CALLBACK TRIGGERED! Steps:", result.steps);
          console.log("🚶 Callback result object:", JSON.stringify(result));
          console.log("🚶 Component mounted:", mountedRef.current);
          console.log("🚶 Platform:", Platform.OS);
          
          if (mountedRef.current) {
            if (Platform.OS === 'ios') {
              // iOS: result.steps is cumulative since subscription started
              const newTotalSteps = baseStepsRef.current + result.steps;
              console.log("🍎 iOS - Calculated total steps:", newTotalSteps);
              
              // Only update if steps actually increased
              if (newTotalSteps > lastKnownStepsRef.current) {
                console.log("🍎 iOS - Updating steps from", lastKnownStepsRef.current, "to", newTotalSteps);
                setTodaySteps(newTotalSteps);
                setLiveSteps(result.steps);
                lastKnownStepsRef.current = newTotalSteps;
              } else {
                console.log("🍎 iOS - No step increase detected");
              }
            } else {
              // Android: Use result.steps directly as total since we can't get historical data
              console.log("🤖 Android - Using live steps as total:", result.steps);
              console.log("🤖 Android - Previous steps:", todaySteps);
              console.log("🤖 Android - Updating UI with steps:", result.steps);
              setTodaySteps(result.steps);
              setLiveSteps(result.steps);
            }
          } else {
            console.log("❌ Component not mounted, ignoring callback");
          }
        });

        console.log("Step tracking initialized successfully");

      } catch (liveTrackingError) {
        console.error("Live tracking failed:", liveTrackingError);
        if (mountedRef.current) {
          setError("Unable to start live step tracking. Check permissions.");
        }
      }
    };

    initializePedometer();

    return () => {
      mountedRef.current = false;
      if (subscriptionRef.current) {
        console.log("Cleaning up step tracking subscription");
        subscriptionRef.current.remove();
        subscriptionRef.current = null;
      }
    };
  }, []);

  const getProgressPercentage = (): number => {
    return Math.min((todaySteps / dailyGoal) * 100, 100);
  };

  const getMotivationalMessage = (): string => {
    const percentage = getProgressPercentage();
    if (percentage >= 100) return "Congratulations! Goal achieved!";
    if (percentage >= 75) return "Almost there! Keep going!";
    if (percentage >= 50) return "Halfway to your goal!";
    if (percentage >= 25) return "Good start! Keep moving!";
    return "Every step counts!";
  };

  const formatSteps = (steps: number): string => {
    return steps.toLocaleString();
  };

  // Debug function to test pedometer
  const testPedometer = async () => {
    console.log("Testing pedometer functionality...");
    try {
      const isAvailable = await Pedometer.isAvailableAsync();
      console.log("Pedometer available:", isAvailable);
      
      if (isAvailable) {
        if (Platform.OS === 'ios') {
          // Test with historical data on iOS
          const end = new Date();
          const start = new Date(end.getTime() - 1000 * 60 * 60); // Last hour
          try {
            const result = await Pedometer.getStepCountAsync(start, end);
            console.log("Last hour steps:", result.steps);
            Alert.alert("Test Result", `Pedometer working. Last hour: ${result.steps} steps`);
          } catch (err) {
            Alert.alert("Test Result", `Historical data failed: ${err}. Live tracking may still work.`);
          }
        } else {
          // Android - just confirm availability
          Alert.alert("Test Result", "Pedometer is available on this device.");
        }
      } else {
        Alert.alert("Test Result", "Pedometer not available on this device");
      }
    } catch (err) {
      console.error("Test failed:", err);
      Alert.alert("Test Failed", String(err));
    }
  };

  // Function to request permissions
  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      Alert.alert(
        "Permissions Required",
        "For step tracking to work properly, please:\n\n1. Go to Settings > Apps > LiveWell > Permissions\n2. Enable 'Physical Activity' or 'Sensors' permission\n3. Restart the app\n\nNote: Some devices may call this 'Body Sensors' or 'Motion' permission.\n\nIMPORTANT: On Android, only steps taken after opening the app will be counted.",
        [
          { text: "Open Settings", onPress: () => console.log("User should open settings") },
          { text: "OK" }
        ]
      );
    } else if (Platform.OS === 'ios') {
      Alert.alert(
        "Permissions Required",
        "For step tracking to work:\n\n1. Go to Settings > Privacy & Security > Motion & Fitness\n2. Enable 'Fitness Tracking'\n3. Enable 'LiveWell' under 'Apps'\n4. Restart the app",
        [{ text: "OK" }]
      );
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.header}>Step Tracker</Text>
        <Text style={styles.statusText}>Initializing step tracking...</Text>
        {Platform.OS !== 'web' && (
          <>
            <Text style={styles.helpText}>Make sure to allow physical activity permissions</Text>
            <TouchableOpacity style={styles.debugButton} onPress={testPedometer}>
              <Text style={styles.debugButtonText}>Test Pedometer</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    );
  }

  if (error && isPedometerAvailable === "error") {
    return (
      <View style={styles.container}>
        <Text style={styles.header}>Step Tracker</Text>
        <Text style={styles.errorText}>Step tracking unavailable</Text>
        <Text style={styles.helpText}>{error}</Text>
        <TouchableOpacity style={styles.permissionButton} onPress={requestPermissions}>
          <Text style={styles.permissionButtonText}>Check Permissions</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.debugButton} onPress={testPedometer}>
          <Text style={styles.debugButtonText}>Test Pedometer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (isPedometerAvailable === "unavailable") {
    if (Platform.OS === "web") {
      return (
        <View style={styles.container}>
          <Text style={styles.header}>Step Tracker</Text>
          <Text style={styles.demoText}>Web Demo Mode</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.stepCount}>{formatSteps(todaySteps)}</Text>
              <Text style={styles.stepLabel}>Demo Steps</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.goalText}>{formatSteps(dailyGoal)}</Text>
              <Text style={styles.stepLabel}>Daily Goal</Text>
            </View>
          </View>
          <Text style={styles.helpText}>
            Step tracking requires a mobile device with sensors
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.container}>
        <Text style={styles.header}>Step Tracker</Text>
        <Text style={styles.statusText}>Step tracking not available</Text>
        <Text style={styles.helpText}>This device doesn't support step counting</Text>
        <TouchableOpacity style={styles.debugButton} onPress={testPedometer}>
          <Text style={styles.debugButtonText}>Test Anyway</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Main tracking interface
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Step Tracker</Text>
      
      <View style={styles.liveIndicator}>
        <View style={styles.pulseCircle} />
        <Text style={styles.liveText}>Live Tracking Active</Text>
      </View>
      
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.stepCount}>{formatSteps(todaySteps)}</Text>
          <Text style={styles.stepLabel}>
            {Platform.OS === 'android' ? 'Steps Today' : 'Steps Today'}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.stepCount}>{formatSteps(dailyGoal)}</Text>
          <Text style={styles.stepLabel}>Daily Goal</Text>
        </View>
      </View>

      {liveSteps > 0 && Platform.OS === 'ios' && (
        <View style={styles.liveStepsContainer}>
          <Text style={styles.liveStepsText}>+{formatSteps(liveSteps)} steps this session</Text>
        </View>
      )}

      <View style={styles.progressBarContainer}>
        <View 
          style={[styles.progressBar, { width: `${getProgressPercentage()}%` }]} 
        />
      </View>

      <Text style={styles.progressText}>
        {Math.round(getProgressPercentage())}% of daily goal
      </Text>

      <Text style={styles.motivationText}>{getMotivationalMessage()}</Text>

      {error && (
        <Text style={styles.warningText}>{error}</Text>
      )}

      <View style={styles.debugContainer}>
        <TouchableOpacity style={styles.debugButton} onPress={testPedometer}>
          <Text style={styles.debugButtonText}>Test Pedometer</Text>
        </TouchableOpacity>
      </View>

      {todaySteps > 0 && (
        <View style={styles.additionalStats}>
          <Text style={styles.additionalText}>
            Estimated distance: {((todaySteps * 0.0008) * 1000).toFixed(0)}m
          </Text>
          <Text style={styles.additionalText}>
            Estimated calories: {Math.round(todaySteps * 0.04)} cal
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#f0fdf4",
    borderWidth: 2,
    borderColor: "#22c55e",
    marginVertical: 10,
    alignItems: "center",
  },
  header: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
    color: "#1a1a1a",
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    marginBottom: 16,
    paddingRight:50,
    paddingLeft:50,
  },
  statItem: {
    alignItems: "center",
  },
  stepCount: {
    fontSize: 28,
    fontWeight: "700",
    color: "#22c55e",
    marginBottom: 4,
  },
  goalText: {
    fontSize: 20,
    fontWeight: "600",
    color: "#166534",
    marginBottom: 4,
  },
  stepLabel: {
    fontSize: 12,
    color: "#666666",
    textAlign: "center",
  },
  progressBarContainer: {
    width: "100%",
    height: 8,
    backgroundColor: "#dcfce7",
    borderRadius: 4,
    marginBottom: 12,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#22c55e",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#166534",
    marginBottom: 8,
  },
  motivationText: {
    fontSize: 14,
    color: "#22c55e",
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 8,
  },
  additionalStats: {
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#dcfce7",
    paddingTop: 12,
    width: "100%",
    marginTop: 12,
  },
  additionalText: {
    fontSize: 12,
    color: "#666666",
    marginBottom: 2,
  },
  statusText: {
    fontSize: 16,
    color: "#666666",
    marginBottom: 8,
    textAlign: "center",
  },
  errorText: {
    fontSize: 16,
    color: "#dc2626",
    marginBottom: 8,
    fontWeight: "600",
    textAlign: "center",
  },
  warningText: {
    fontSize: 12,
    color: "#f59e0b",
    marginBottom: 8,
    textAlign: "center",
    fontStyle: "italic",
  },
  androidWarning: {
    fontSize: 12,
    color: "#f59e0b",
    backgroundColor: "#fef3c7",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 12,
    textAlign: "center",
    fontWeight: "600",
  },
  helpText: {
    fontSize: 12,
    color: "#666666",
    textAlign: "center",
    lineHeight: 16,
    marginBottom: 8,
  },
  instructionText: {
    fontSize: 12,
    color: "#22c55e",
    textAlign: "center",
    fontStyle: "italic",
    marginTop: 8,
  },
  demoText: {
    fontSize: 12,
    color: "#f59e0b",
    fontWeight: "600",
    marginBottom: 12,
    backgroundColor: "#fef3c7",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  liveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#dcfce7",
    borderRadius: 12,
  },
  pulseCircle: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#22c55e",
    marginRight: 6,
  },
  liveText: {
    fontSize: 12,
    color: "#166534",
    fontWeight: "600",
  },
  liveStepsContainer: {
    backgroundColor: "#f0f9ff",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 12,
  },
  liveStepsText: {
    fontSize: 14,
    color: "#0369a1",
    fontWeight: "600",
    textAlign: "center",
  },
  debugContainer: {
    marginTop: 8,
    marginBottom: 8,
  },
  debugButton: {
    backgroundColor: "#3b82f6",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginTop: 8,
  },
  debugButtonText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "600",
  },
  permissionButton: {
    backgroundColor: "#f59e0b",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 8,
    marginBottom: 8,
  },
  permissionButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
});

export default StepTracker;