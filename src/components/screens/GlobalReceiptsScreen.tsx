import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Dimensions,
  StyleSheet,
  RefreshControl,
  StatusBar,
} from "react-native";
import { useSafeAreaInsets, SafeAreaView } from "react-native-safe-area-context";
import { useColorScheme } from "nativewind";
import { LoadingScreen } from "@/components/atoms/LoadingScreen/LoadingScreen";
import { Text } from "@/components/atoms/Text/Text";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";

import { useAuthStore } from "@/services/store/auth.store";
import { useLanguageStore } from "@/services/store/language.store";
import { getGroupsApi, Group } from "@/services/api/group.api";
import {
  getGroupAttachmentsApi,
  AttachmentItem,
} from "@/services/api/upload.api";

const { width, height } = Dimensions.get("window");

/* ================= TYPES ================= */

interface EnrichedAttachment extends AttachmentItem {
  groupId: string;
  groupName: string;
}

/* ================= HELPERS ================= */
const getUploaderName = (att?: any) => {
  if (!att) return "Guest";
  if (att.uploaded_by?.full_name) return att.uploaded_by.full_name;
  if (att.uploaded_by_name) return att.uploaded_by_name;
  return "Guest";
};

async function fetchAllGroups() {
  let page = 1;
  let total = 1;
  const all: Group[] = [];

  do {
    const res = await getGroupsApi(page, 50);
    all.push(...(res?.items ?? []));
    total = res?.total_pages ?? 1;
    page++;
  } while (page <= total);

  return all;
}

async function fetchAllAttachments(groupId: string) {
  let page = 1;
  let total = 1;
  const all: AttachmentItem[] = [];

  do {
    const res = await getGroupAttachmentsApi(groupId, page, 50);
    all.push(...(res?.data ?? []));
    total = res?.pagination?.total_pages ?? 1;
    page++;
  } while (page <= total);

  return all;
}

/* ================= SCREEN ================= */

export default function GlobalReceiptsScreen() {
  const t = useLanguageStore((s) => s.t);
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [groups, setGroups] = useState<Group[]>([]);
  const [attachments, setAttachments] = useState<EnrichedAttachment[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<EnrichedAttachment | null>(
    null,
  );

  /* ================= FETCH ================= */

  const fetchData = async () => {
    try {
      const groupsArr = await fetchAllGroups();
      setGroups(groupsArr);

      const results = await Promise.all(
        groupsArr.map(async (g) => {
          const raw = await fetchAllAttachments(g.id);
          return raw.map((a) => ({
            ...a,
            groupId: g.id,
            groupName: g.name,
          }));
        }),
      );

      const all = results
        .flat()
        .sort(
          (a, b) =>
            new Date(b.uploaded_at).getTime() -
            new Date(a.uploaded_at).getTime(),
        );

      setAttachments(all);
    } catch (e) {
      console.log("❌ fetch error", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (!token || !user) return;
      setLoading(true);
      fetchData();
    }, [token, user?.id]),
  );

  /* ================= FILTER ================= */

  const filtered = selectedGroupId
    ? attachments.filter((a) => a.groupId === selectedGroupId)
    : attachments;

  const grouped = useMemo(() => {
    const map: Record<string, EnrichedAttachment[]> = {};
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    filtered.forEach((att) => {
      const d = new Date(att.uploaded_at);
      const dStr = d.toDateString();

      let title = "";
      if (dStr === today) title = "Hôm nay";
      else if (dStr === yesterday) title = "Hôm qua";
      else title = `${d.getDate()} Th${d.getMonth() + 1}`;

      if (!map[title]) map[title] = [];
      map[title].push(att);
    });

    return Object.entries(map).map(([title, data]) => ({
      title,
      data,
    }));
  }, [filtered]);

  /* ================= RENDER ================= */

  if (loading && !refreshing) {
    return (
      <LoadingScreen />
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-100 dark:bg-[#1D2A3A]">
      {/* HEADER */}
      {/* CONTENT */}
      <ScrollView
        className="flex-1 px-4"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={fetchData} />
        }
      >
        <View className="pb-4">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity
              onPress={() => setSelectedGroupId(null)}
              className={`mr-3 px-4 py-1.5 rounded-full border ${
                selectedGroupId === null
                  ? "bg-blue-600 border-blue-600"
                  : "bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-700"
              }`}
            >
              <Text
                className={`${
                  selectedGroupId === null ? "text-white" : "text-gray-600 dark:text-gray-300"
                }`}
              >
                {t.gallery?.all_groups || "Tất cả"}
              </Text>
            </TouchableOpacity>

            {groups.map((g) => {
              const active = selectedGroupId === g.id;
              return (
                <TouchableOpacity
                  key={g.id}
                  onPress={() => setSelectedGroupId(g.id)}
                  className={`mr-3 px-4 py-1.5 rounded-full border ${
                    active
                      ? "bg-blue-600 border-blue-600"
                      : "bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-700"
                  }`}
                >
                  <Text className={active ? "text-white" : "text-gray-600 dark:text-gray-300"}>
                    {g.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
        {grouped.map((section) => (
          <View key={section.title} className="mb-6">
            <Text className="font-bold mb-2 text-slate-900 dark:text-white">{section.title}</Text>

            <View className="flex-row flex-wrap">
              {section.data.map((item, idx) => (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => setSelectedImage(item)}
                  style={{
                    width: (width - 16 * 2 - 12) / 2,
                    marginRight: idx % 2 === 0 ? 12 : 0,
                    marginBottom: 12,
                  }}
                >
                  <View className="h-64 rounded-xl overflow-hidden bg-white">
                    <Image
                      source={{ uri: item.file_url }}
                      className="w-full h-full"
                      resizeMode="cover"
                    />

                    <LinearGradient
                      colors={["transparent", "rgba(0,0,0,0.8)"]}
                      style={StyleSheet.absoluteFill}
                    />

                    <Text className="absolute bottom-3 left-3 text-white font-bold" numberOfLines={1}>
                      {item.groupName}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
        {grouped.length === 0 && !loading && (
          <View className="items-center justify-center pt-20">
            <Ionicons name="images-outline" size={64} color={isDark ? "#475569" : "#CBD5E1"} />
            <Text className="text-gray-500 dark:text-gray-400 mt-4 text-center">
              {t.group_detail?.no_photos || "Chưa có ảnh nào"}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* FULLSCREEN VIEWER */}
      <Modal visible={!!selectedImage} transparent animationType="fade" onRequestClose={() => setSelectedImage(null)}>
        <View style={styles.modalContainer}>
          <StatusBar hidden />

          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => setSelectedImage(null)}
          >
            <Ionicons name="close" size={28} color="white" />
          </TouchableOpacity>

          {selectedImage && (
            <>
              <Image
                source={{ uri: selectedImage.file_url }}
                style={styles.fullImage}
                resizeMode="contain"
              />

              {/* INFO FOOTER */}
              <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
                <Text style={styles.footerText}>
                  {t.gallery.uploaded_by}: {getUploaderName(selectedImage)}
                </Text>

                <Text style={styles.footerTime}>
                  {new Date(selectedImage.uploaded_at).toLocaleString("vi-VN")}
                </Text>
              </View>
            </>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "black",
    // ❌ bỏ justifyContent để giống A
  },

  closeBtn: {
    position: "absolute",
    top: 40, // ✅ giống A
    right: 20,
    zIndex: 10,
  },

  fullImage: {
    width: "100%",
    height: "100%",
  },

  footer: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    padding: 20, // ✅ giống A
    backgroundColor: "rgba(0,0,0,0.6)", // ✅ giống A
  },

  footerText: {
    color: "white", // ✅ giống A
  },

  footerTime: {
    color: "white",
    fontSize: 12,
    opacity: 0.8,
    marginTop: 0, // ✅ A không có spacing riêng
  },
});
