import React from "react";
import { View, Text, Switch, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type Props = {
  name?: string;
  email?: string;
  onSignInEmail: () => void;
  onToggleNotifications: (v: boolean) => void;
  notificationsEnabled: boolean;
  onLogout: () => void;
  onContinueAsGuest?: () => void;
};

export default function SettingsTemplate(props: Props) {
  return (
    <View style={styles.page}>
      <View style={styles.profileCard}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>
            {(props.name || "")
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase() || "U"}
          </Text>
        </View>
        <View style={{ marginLeft: 12 }}>
          <Text style={styles.name}>{props.name || "Khách"}</Text>
          <Text style={styles.email}>{props.email || ""}</Text>
        </View>
      </View>

      <View style={styles.section}>
        {/* Google sign-in removed; keep a single sign-in option (Email) */}

        <TouchableOpacity style={styles.row} onPress={props.onSignInEmail}>
          <Ionicons name="mail-outline" size={20} color="#1f2937" />
          <Text style={styles.rowText}>Sign in with Email</Text>
        </TouchableOpacity>

        <View style={styles.rowRight}>
          <Text style={styles.rowText}>Notifications</Text>
          <Switch
            value={props.notificationsEnabled}
            onValueChange={props.onToggleNotifications}
          />
        </View>

        {/* Support action removed per design request (floating support bubble not wanted) */}

        {props.onContinueAsGuest ? (
          <TouchableOpacity
            style={styles.row}
            onPress={props.onContinueAsGuest}
          >
            <Ionicons name="person-circle-outline" size={20} color="#1f2937" />
            <Text style={styles.rowText}>Tiếp tục với tư cách Khách</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.logoutBtn} onPress={props.onLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#f6f7fb", padding: 16 },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    elevation: 2,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#eef2ff",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: { color: "#1e40af", fontWeight: "700", fontSize: 20 },
  name: { fontSize: 18, fontWeight: "700" },
  email: { color: "#6b7280" },
  section: {
    marginTop: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 8,
  },
  row: { flexDirection: "row", alignItems: "center", padding: 12, gap: 12 },
  rowText: { marginLeft: 12, fontSize: 16 },
  rowRight: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
  },
  footer: { marginTop: 20, alignItems: "center" },
  logoutBtn: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
  },
  logoutText: { color: "#dc2626", fontWeight: "700" },
});
