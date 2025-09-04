import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

const HomeWorkouts = ({ workouts, onSelect }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>🏠 Home Workouts</Text>
      <Text style={styles.sectionDescription}>
        Simple exercises you can do at home
      </Text>

      {workouts.map((workout) => (
        <TouchableOpacity
          key={workout.id}
          style={styles.workoutCard}
          onPress={() => onSelect && onSelect(workout)}
        >
          <View style={[styles.workoutIcon, { backgroundColor: `${workout.color}20` }]}>
            <Text style={styles.workoutEmoji}>{workout.icon}</Text>
          </View>
          <View style={styles.workoutText}>
            <Text style={styles.workoutTitle}>{workout.title}</Text>
            <Text style={styles.workoutDescription}>{workout.description}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default HomeWorkouts;

const styles = StyleSheet.create({
  container: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    textAlign: "center",
    color: "#555",
    marginBottom: 16,
  },
  workoutCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: "#e9ecef",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 2,
  },
  workoutIcon: {
    borderRadius: 30,
    width: 50,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  workoutEmoji: {
    fontSize: 24,
  },
  workoutText: {
    flex: 1,
  },
  workoutTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 4,
  },
  workoutDescription: {
    fontSize: 14,
    color: "#555",
  },
});