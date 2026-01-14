import { View, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type Props = {
  onGoogle: () => void;
  onFacebook: () => void;
};

export default function SocialLoginButtons({ onGoogle, onFacebook }: Props) {
  return (
    <View style={styles.container}>
      <Pressable style={styles.iconBtn} onPress={onGoogle}>
        <Ionicons name="logo-google" size={20} color="#DB4437" />
      </Pressable>

      <Pressable style={styles.iconBtn} onPress={onFacebook}>
        <Ionicons name="logo-facebook" size={20} color="#1877F2" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 24,
    marginTop: 8,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
});
