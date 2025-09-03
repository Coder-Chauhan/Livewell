import { Pedometer } from "expo-sensors";
import React, { useEffect, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";

const StepTracker = () => {
  const [isPedometerAvailable, setIsPedometerAvailable] = useState("checking...");
  const [todaySteps, setTodaySteps] = useState(0);
  let subscription: any = null;

  useEffect(() => {
    // Handle Web explicitly (no pedometer support)
    if (Platform.OS === "web") {
      setIsPedometerAvailable("no");
      return;
    }

    // Check availability on device
    Pedometer.isAvailableAsync().then(
      (result) => setIsPedometerAvailable(result ? "yes" : "no"),
      (error) => setIsPedometerAvailable("error: " + error)
    );

    // Track steps in real-time if available
    subscription = Pedometer.watchStepCount((result) => {
      setTodaySteps(result.steps);
    });

    return () => {
      subscription && subscription.remove();
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>👣 Step Tracker</Text>
      <Text style={styles.text}>Pedometer available: {isPedometerAvailable}</Text>
      {isPedometerAvailable === "yes" ? (
        <Text style={styles.text}>Steps Today: {todaySteps}</Text>
      ) : null}
    </View>
  );
};

export default StepTracker;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    borderRadius: 12,
    backgroundColor: "#f0fdf4",
    borderWidth: 2,
    borderColor: "#22c55e",
    marginVertical: 20,
    alignItems: "center",
  },
  header: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 10,
  },
  text: {
    fontSize: 16,
    marginVertical: 4,
  },
});