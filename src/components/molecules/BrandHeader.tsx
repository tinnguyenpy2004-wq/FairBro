import { View, StyleSheet } from "react-native";
import AppText from "src/components/atoms/Text/AppText";

export default function BrandHeader() {
  return (
    <View style={styles.container}>
      <AppText fontSize={80} weight="bold" align="center">
        FairBro
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginBottom: 32,
  },
});
