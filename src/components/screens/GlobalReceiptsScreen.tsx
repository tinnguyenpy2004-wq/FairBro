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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/atoms/Text/Text";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { useAuthStore } from "@/services/store/auth.store";

import { getGroupsApi, Group } from "@/services/api/group.api";
import {
  getGroupAttachmentsApi,
  AttachmentItem,
} from "@/services/api/upload.api";
import { useLanguageStore } from "@/services/store/language.store";

const { width } = Dimensions.get("window");

/* ================= TYPES ================= */

interface EnrichedAttachment extends AttachmentItem {
  groupId: string;
  groupName: string;
}

/* ================= HELPERS ================= */

async function fetchAllAttachments(groupId: string) {
  let page = 1;
  let totalPages = 1;
  const all: AttachmentItem[] = [];

  do {
    const res = await getGroupAttachmentsApi(groupId, page, 50);
    const items = Array.isArray(res?.data) ? res.data : [];

    all.push(...items);

    totalPages = res?.pagination?.total_pages ?? 1;
    page++;
  } while (page <= totalPages);

  return all;
}

async function fetchAllGroups() {
  let page = 1;
  let totalPages = 1;
  const all: Group[] = [];

  do {
    const res = await getGroupsApi(page, 50);
    const items = Array.isArray(res?.items) ? res.items : [];

    all.push(...items);

    totalPages = res?.total_pages ?? 1;
    page++;
  } while (page <= totalPages);

  return all;
}

/* ================= SCREEN ================= */

export default function GlobalReceiptsScreen() {
  const t = useLanguageStore((s) => s.t);
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [groups, setGroups] = useState<Group[]>([]);
  const [attachments, setAttachments] = useState<EnrichedAttachment[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<EnrichedAttachment | null>(
    null,
  );

  /* ================= FETCH ================= */

  const fetchAllReceipts = async () => {
    try {
      const groupsArr = await fetchAllGroups();
      setGroups(groupsArr);

      if (!groupsArr.length) {
        setAttachments([]);
        return;
      }

      const results = await Promise.all(
        groupsArr.map(async (group) => {
          try {
            const raw = await fetchAllAttachments(group.id);

            return raw.map((att) => ({
              ...att,
              groupId: group.id,
              groupName: group.name,
            }));
          } catch (e) {
            console.warn("Skip group", group.id, e);
            return [];
          }
        }),
      );

      const all = results.flat();

      all.sort(
        (a, b) =>
          new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime(),
      );

      setAttachments(all);
    } catch (err) {
      console.error("❌ Failed to fetch receipts", err);
      setAttachments([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (!token || !user) return;

      setLoading(true);
      fetchAllReceipts();
    }, [token, user?.id]),
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchAllReceipts();
  };

  /* ================= FILTER ================= */

  const filtered = selectedGroupId
    ? attachments.filter((a) => a.groupId === selectedGroupId)
    : attachments;

  const grouped = useMemo(() => {
    const map: Record<string, EnrichedAttachment[]> = {};

    filtered.forEach((att) => {
      const date = new Date(att.uploaded_at);
      const dateStr = date.toDateString();

      const today = new Date().toDateString();
      const yesterday = new Date(Date.now() - 86400000).toDateString();

      let title = "";

      if (dateStr === today) {
        title = "Hôm nay";
      } else if (dateStr === yesterday) {
        title = "Hôm qua";
      } else {
        const day = date.getDate().toString().padStart(2, "0");
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        title = `${day} Th${month}`;
      }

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
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* HEADER */}
      <View className="pt-4 pb-2 px-5 bg-white dark:bg-slate-900">
        <View className="flex-row items-center gap-3 mb-4">
          <Image
            source={require("assets/logo_hd.png")}
            style={{ width: 40, height: 40, borderRadius: 10 }}
          />
          <Text className="text-3xl font-bold text-slate-900 dark:text-white">
            {t.gallery?.title || "Kho ảnh"}
          </Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            onPress={() => setSelectedGroupId(null)}
            className={`mr-3 px-4 py-1.5 rounded-full border ${
              selectedGroupId === null
                ? "bg-blue-600 border-blue-600"
                : "bg-white border-slate-300"
            }`}
          >
            <Text
              className={`font-medium ${
                selectedGroupId === null ? "text-white" : "text-slate-600"
              }`}
            >
              Tất cả
            </Text>
          </TouchableOpacity>

          {groups.map((g) => {
            const isSelected = selectedGroupId === g.id;

            return (
              <TouchableOpacity
                key={g.id}
                onPress={() => setSelectedGroupId(g.id)}
                className={`mr-3 px-4 py-1.5 rounded-full border ${
                  selectedGroupId === g.id
                    ? "bg-blue-600 border-blue-600"
                    : "bg-white border-slate-300"
                }`}
              >
                <Text
                  className={`font-medium ${
                    selectedGroupId === g.id ? "text-white" : "text-slate-600"
                  }`}
                >
                  {g.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        className="flex-1 px-4"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {grouped.map((section) => (
          <View key={section.title} className="mb-6">
            <Text className="font-bold mb-2">{section.title}</Text>

            <View className="flex-row flex-wrap">
              {section.data.map((item, index) => (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => setSelectedImage(item)}
                  style={{
                    width: (width - 16 * 2 - 12) / 2,
                    marginRight: index % 2 === 0 ? 12 : 0,
                    marginBottom: 12,
                  }}
                >
                  <View className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 h-64 relative">
                    <Image
                      source={{ uri: item.file_url }}
                      className="w-full h-full"
                      style={{ resizeMode: "cover" }}
                    />

                    <LinearGradient
                      colors={["transparent", "rgba(0,0,0,0.8)"]}
                      style={StyleSheet.absoluteFill}
                    />

                    <View className="absolute bottom-3 left-3 right-3">
                      <Text
                        className="text-white font-bold text-sm"
                        numberOfLines={2}
                      >
                        {item.groupName}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {!filtered.length && (
          <View className="items-center mt-20">
            <Ionicons name="images-outline" size={64} color="#94A3B8" />
            <Text className="text-slate-400 mt-4">Chưa có ảnh</Text>
          </View>
        )}
      </ScrollView>

      {/* MODAL */}
      <Modal visible={!!selectedImage} transparent>
        <TouchableOpacity
          onPress={() => setSelectedImage(null)}
          className="flex-1 bg-black justify-center items-center"
        >
          {selectedImage && (
            <Image
              source={{ uri: selectedImage.file_url }}
              style={{ width, height: width * 1.3 }}
              resizeMode="contain"
            />
          )}
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}
