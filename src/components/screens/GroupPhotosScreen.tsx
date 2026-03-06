import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  Image,
  Dimensions,
  TouchableOpacity,
  Modal,
  Text,
  RefreshControl,
  StatusBar,
} from "react-native";
import { LoadingScreen } from "@/components/atoms/LoadingScreen/LoadingScreen";
import { Ionicons } from "@expo/vector-icons";
import {
  getGroupAttachmentsApi,
  AttachmentItem,
} from "@/services/api/upload.api";
import { useColorScheme } from "nativewind";
import Toast from "react-native-toast-message";
import { Colors } from "@/constants/Colors";
import { useLanguageStore } from "@/services/store/language.store";
import { useFocusEffect } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Props {
  groupId: string;
}

const { width } = Dimensions.get("window");
const COLUMNS = 3;
const IMAGE_SIZE = width / COLUMNS - 2;
const LIMIT = 20;

export function GroupPhotosScreen({ groupId }: Props) {
  const { colorScheme } = useColorScheme();
  const colors = Colors[colorScheme || "light"];
  const t = useLanguageStore((s) => s.t);
  const insets = useSafeAreaInsets();

  const [images, setImages] = useState<AttachmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [selectedImage, setSelectedImage] = useState<AttachmentItem | null>(
    null,
  );

  const fetchImages = async (pageNum = 1, isRefresh = false) => {
    try {
      if (pageNum === 1) setLoading(true);

      const res = await getGroupAttachmentsApi(groupId, pageNum, LIMIT);

      setImages((prev) => (isRefresh ? res.data : [...prev, ...res.data]));

      setHasMore(res.pagination.current_page < res.pagination.total_pages);
    } catch (err) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Không thể tải ảnh của nhóm",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  /* 
   * Use useFocusEffect so it refreshes when navigating back from AddScreen 
   * (e.g. User adds photo, goes back, switches to Photo tab, or if Photo tab was active)
   */
  useFocusEffect(
    React.useCallback(() => {
      setPage(1);
      fetchImages(1, true);
    }, [groupId])
  );

  const onRefresh = () => {
    setRefreshing(true);
    setPage(1);
    fetchImages(1, true);
  };

  const loadMore = () => {
    if (!hasMore || loading || refreshing) return;
    const next = page + 1;
    setPage(next);
    fetchImages(next);
  };

  const renderItem = ({ item }: { item: AttachmentItem }) => (
    <TouchableOpacity onPress={() => setSelectedImage(item)}>
      <Image
        source={{ uri: item.file_url }}
        style={{ width: IMAGE_SIZE, height: IMAGE_SIZE, margin: 1 }}
      />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {loading && page === 1 ? (
        <LoadingScreen />
      ) : (
        <FlatList
          data={images}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          numColumns={COLUMNS}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Ionicons
                name="images-outline"
                size={48}
                color={colors.subText}
              />
              <Text style={{ color: colors.subText, marginTop: 10 }}>
                {t.group_detail?.no_photos || "Chưa có ảnh nào"}
              </Text>
            </View>
          }
        />
      )}

      {/* FULLSCREEN VIEWER */}
      <Modal visible={!!selectedImage} transparent onRequestClose={() => setSelectedImage(null)}>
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
              <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
                <Text style={styles.footerText}>
                  {t.gallery.uploaded_by}:{" "}
                  {selectedImage.uploaded_by?.full_name || "Guest"}
                </Text>
                <Text
                  style={[styles.footerText, { fontSize: 12, opacity: 0.8 }]}
                >
                  {new Date(selectedImage.uploaded_at).toLocaleString("vi-VN")}
                </Text>
              </View>
            </>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { alignItems: "center", marginTop: 40 },
  modalContainer: { flex: 1, backgroundColor: "black" },
  closeBtn: {
    position: "absolute",
    top: 40,
    right: 20,
    zIndex: 10,
  },
  fullImage: { width: "100%", height: "100%" },
  footer: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    padding: 20,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  footerText: { color: "white" },
});
