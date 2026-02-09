import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { Colors } from "@/constants/Colors";

interface MaterialFabButtonProps {
  onPress: () => void;
}

export function MaterialFabButton({ onPress }: MaterialFabButtonProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={styles.materialFabWrapper}
    >
      <View style={styles.fab}>
        <View style={styles.plusH} />
        <View style={styles.plusV} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  materialFabWrapper: {
    alignSelf: "center",
    zIndex: 10,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.light.primary, // Using primary color from theme
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  plusH: {
    position: "absolute",
    width: 24,
    height: 3,
    backgroundColor: "#fff",
  },
  plusV: {
    position: "absolute",
    width: 3,
    height: 24,
    backgroundColor: "#fff",
  },
});
