import { View, StyleSheet } from "react-native";
import AppText from "src/components/atoms/Text/AppText";

export default function BrandHeader() {
  return (
    <View style={styles.container}>
      <AppText
        fontSize={64}
        weight="semibold"
        align="center"
        style={styles.brand}
      >
        FairBro
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 24,
  },
  brand: {
    fontFamily: 'Montserrat',
    letterSpacing: -1.5,
  },
});
