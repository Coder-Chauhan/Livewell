import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

const HealthTips = ({ tips, onSelectTip }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Your Health Tips</Text>
      <Text style={styles.sectionDescription}>
        Simple steps to stay healthy every day
      </Text>

      {tips.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={[styles.tipCard, { borderLeftColor: item.color, borderLeftWidth: 6 }]}
          onPress={() => onSelectTip && onSelectTip(item)}
        >
          <View style={[styles.tipIcon, { backgroundColor: `${item.color}20` }]}>
            <Text style={styles.tipIconEmoji}>{item.icon}</Text>
          </View>
          <View style={styles.tipTextContainer}>
            <Text style={styles.tipTitle}>{item.title}</Text>
            <Text style={styles.tipDescription}>{item.description}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default HealthTips;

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
  tipCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: "#e9ecef",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 2,
  },
  tipIcon: {
    borderRadius: 30,
    width: 50,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  tipIconEmoji: {
    fontSize: 26,
  },
  tipTextContainer: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 4,
  },
  tipDescription: {
    fontSize: 14,
    color: "#555",
  },
});