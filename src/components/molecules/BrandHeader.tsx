import React from "react";
import { View, Image, StyleSheet } from "react-native";
import AppText from "@/components/atoms/Text/AppText";

export default function BrandHeader() {
  return (
    <View style={styles.container}>
      {/* 
        Placeholder for Brand Logo. 
        You can replace the Text with an Image if you have one.
      */}
      <View style={styles.logoPlaceholder}>
        <AppText size="xl" weight="bold" color="primary">FairBro</AppText>
      </View>
      <AppText size="md" color="secondary" align="center">
        Chia sẻ chi phí dễ dàng
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginBottom: 32,
  },
  logoPlaceholder: {
    marginBottom: 8,
    alignItems: "center",
    justifyContent: "center",
  },
});
