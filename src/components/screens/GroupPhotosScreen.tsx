import React, { useState, useEffect, useCallback } from "react";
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
import { Ionicons } from "@expo/vector-icons";
import { getGroupAttachmentsApi, AttachmentItem } from "@/services/api/upload.api";
import { useColorScheme } from "nativewind";
import Toast from "react-native-toast-message";
import { Colors } from "@/constants/Colors";
import { useLanguageStore } from "@/services/store/language.store";

interface Props {
  groupId: string;
}

const { width } = Dimensions.get("window");
const COLUMNS = 3;
const IMAGE_SIZE = width / COLUMNS - 2;

export function GroupPhotosScreen({ groupId }: Props) {
  const { colorScheme } = useColorScheme();
  const theme = colorScheme || "light";
  const colors = Colors[theme];
  const t = useLanguageStore((s) => s.t);

  const [images, setImages] = useState<AttachmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  // Viewer State
  const [selectedImage, setSelectedImage] = useState<AttachmentItem | null>(null);

  const fetchImages = async (pageNum: number, isRefresh = false) => {
    try {
      if (pageNum === 1) setLoading(true);
      const res = await getGroupAttachmentsApi(groupId, pageNum, 20);
      
      if (isRefresh) {
        setImages(res.data);
      } else {
        setImages((prev) => [...prev, ...res.data]);
      }

      setHasMore(res.data.length === 20); // If < limit, no more
    } catch (error) {
      console.error(error);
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

  useEffect(() => {
    fetchImages(1, true);
  }, [groupId]);

  const onRefresh = () => {
    setRefreshing(true);
    setPage(1);
    fetchImages(1, true);
  };

  const loadMore = () => {
    if (!hasMore || loading) return;
    const nextPage = page + 1;
    setPage(nextPage);
    fetchImages(nextPage);
  };

  const renderItem = ({ item }: { item: AttachmentItem }) => (
    <TouchableOpacity onPress={() => setSelectedImage(item)} activeOpacity={0.8}>
      <Image
        source={{ uri: item.file_url }}
        style={{ width: IMAGE_SIZE, height: IMAGE_SIZE, margin: 1 }}
        resizeMode="cover"
      />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {loading && page === 1 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={images}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          numColumns={COLUMNS}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.subText} />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Ionicons name="images-outline" size={48} color={colors.subText} />
              <Text style={{ color: colors.subText, marginTop: 10 }}>Chưa có ảnh nào</Text>
            </View>
          }
          contentContainerStyle={{ flexGrow: 1 }}
        />
      )}

      {/* Full Screen Viewer */}
      <Modal 
        visible={!!selectedImage} 
        transparent 
        animationType="fade" 
        onRequestClose={() => setSelectedImage(null)}
      >
        <View style={styles.modalContainer}>
          <StatusBar hidden />
          <TouchableOpacity 
            style={styles.closeBtn} 
            onPress={() => setSelectedImage(null)}
          >
            <Ionicons name="close" size={28} color="white" />
          </TouchableOpacity>

          <View style={styles.imageWrapper}>
            {selectedImage && (
                <Image
                source={{ uri: selectedImage.file_url }}
                style={styles.fullImage}
                resizeMode="contain"
                />
            )}
          </View>

          {/* Info Footer */}
          {selectedImage && (
            <View style={styles.footer}>
                 <Text style={styles.footerText}>
                    {t.gallery.uploaded_by}: {selectedImage.uploaded_by?.full_name || "Guest"}
                 </Text>
                 <Text style={[styles.footerText, { fontSize: 12, opacity: 0.8 }]}>
                    {new Date(selectedImage.uploaded_at).toLocaleString('vi-VN')}
                 </Text>
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  modalContainer: { flex: 1, backgroundColor: "black" },
  closeBtn: {
    position: "absolute",
    top: 40,
    right: 20,
    zIndex: 10,
    padding: 10,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 20,
  },
  imageWrapper: { flex: 1, justifyContent: "center" },
  fullImage: { width: "100%", height: "100%" },
  footer: {
    padding: 20,
    backgroundColor: "rgba(0,0,0,0.7)",
  },
  footerText: {
    color: "white",
    fontSize: 14,
    fontWeight: "500",
  }
});
