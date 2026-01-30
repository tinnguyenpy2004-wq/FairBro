import React, { useState, useCallback, useEffect } from "react";
import {
  ActivityIndicator,
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Image,
  Text as RNText // Use if needed, but we used AppText usually
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import { GroupDetailTemplate } from "../templates/GroupDetailTemplate";
import { GroupDetail_SettingScreen } from "./GroupDetail_SettingScreen";
import { AddExpenseTemplate } from "../templates/AddExpenseTemplate";
import {
  getGroupDetailApi,
  GroupDetailResponse,
  TabType,
} from "@/services/api/group.api";
import { useLanguageStore } from "@/services/store/language.store";
import { Transaction, TransactionPayload } from "@/domain/models/Expense";
import {
  createTransactionApi,
  getTransactionsApi,
  updateTransactionApi
} from "@/services/api/expense.api";
import { uploadTransactionAttachmentsApi } from "@/services/api/upload.api";
import { Category } from "@/domain/models/Category";
import { getCategoriesApi } from "@/services/api/category";
import { GroupBalanceScreen } from "./GroupBalanceScreen";
import { GroupPhotosScreen } from "./GroupPhotosScreen";
import * as ImagePicker from "expo-image-picker";

import { useColorScheme } from "nativewind";
import { Colors } from "@/constants/Colors";

export default function AddExpenseScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { groupId, transaction } = route.params;

  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const colors = Colors[isDark ? "dark" : "light"];

  const [tab, setTab] = useState<TabType>("expense");
  const [data, setData] = useState<GroupDetailResponse | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [images, setImages] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const t = useLanguageStore((s) => s.t);


  /* ================= FETCH ================= */

  const fetchAllData = async () => {
    try {
      setLoading(true);

      const [groupRes, transRes, categoryRes] = await Promise.all([
        getGroupDetailApi(groupId),
        getTransactionsApi(groupId, 1, 20),
        getCategoriesApi(),
      ]);

      setData(groupRes);
      setTransactions(transRes.transactions);
      setCategories(categoryRes);
    } catch (err) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Không thể tải dữ liệu nhóm",
      });
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchAllData();
    }, [groupId]),
  );

  /* ================= ADD TRANSACTION ================= */

  const handleAddTransaction = async (payload: TransactionPayload) => {
    if (!data?.group.id) return;

    try {
      if (transaction) {
          // UPDATE
          await updateTransactionApi(transaction.id, payload);
          Toast.show({
            type: "success",
            text1: t.transaction?.update_success || "Cập nhật thành công",
          });
      } else {
          // CREATE
          const res = await createTransactionApi(data.group.id, payload);
          // 2. Upload Images (if any)
            if (images.length > 0 && res.id) {
                const files = images.map((img, index) => ({
                    uri: img.uri,
                    name: img.fileName || `receipt_${Date.now()}_${index}.jpg`,
                    type: img.mimeType || 'image/jpeg',
                }));
                await uploadTransactionAttachmentsApi(data.group.id, res.id, files);
            }
          Toast.show({
            type: "success",
            text1: "Thành công",
            text2: "Khoản chi đã được lưu!",
          });
      }

      setImages([]); // Clear images
      navigation.goBack(); // Always go back (both update and create)
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2:
          err?.response?.data?.message ||
          err?.response?.data?.detail?.[0]?.msg ||
          "Lỗi tạo chi tiêu",
      });
      throw err;
    }
  };

  useEffect(() => {
    (async () => {
      const { status: libraryStatus } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      const { status: cameraStatus } = 
        await ImagePicker.requestCameraPermissionsAsync();
      
      if (libraryStatus !== "granted" || cameraStatus !== "granted") {
        // Optional: Toast warning
      }
    })();
  }, []);

  const pickImageLibrary = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImages((prev) => [...prev, ...result.assets]);
    }
  };

  const pickImageCamera = async () => {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImages((prev) => [...prev, ...result.assets]);
    }
  };

  const removeImage = (uri: string) => {
    setImages((prev) => prev.filter((img) => img.uri !== uri));
  };

  /* ================= LOADING ================= */

  if (loading || !data) {
    return (
      <View style={[styles.loadingCenter, { backgroundColor: isDark ? colors.background : "#F8F9FB" }]}> 
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  /* ================= UI ================= */

  /* ================= UI ================= */

  return (
      <View style={{ flex: 1, backgroundColor: isDark ? colors.background : "#fff" }}>
        {/* Custom Header similar to GroupDetailTemplate but just for this screen */}
        {/* Or we can reuse GroupDetailTemplate but hide bottom bar? User said "Screen 2" just for adding. 
            Ideally it should look like a modal or a separate screen. 
            Let's keep it simple: Just header + Form. 
        */}
        <View style={{ paddingTop: 40, paddingHorizontal: 16, paddingBottom: 10, flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 8 }}>
                <Ionicons name="arrow-back" size={24} color={isDark ? "#fff" : "#000"} /> 
                {/* We should use theme colors properly later, but keeping it simple for now or use NativeWind/Colors */}
            </TouchableOpacity>
            <View style={{ marginLeft: 16 }}>
               <RNText style={{ fontSize: 18, fontWeight: '700', color: isDark ? "#fff" : "#000" }}>{transaction ? (t.transaction?.edit_title || "Edit Expense") : t.group_detail.add_expense}</RNText>
               <RNText style={{ fontSize: 12, color: isDark ? "#94A3B8" : "#666" }}>{data?.group.name}</RNText>
            </View>
        </View>

        <AddExpenseTemplate
          groupId={data.group.id}
          expenses={[]} // No longer showing list here
          members={data?.members || []}
          currency={data?.group.currency || "VND"}
          categories={categories}
          onAddTransaction={handleAddTransaction}
          initialData={transaction}
          images={images}
          onPickLibrary={pickImageLibrary}
          onPickCamera={pickImageCamera}
          onPreviewImage={setPreviewUri}
          onRemoveImage={removeImage}
        />

      <Modal visible={!!previewUri} transparent animationType="fade">
        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.9)",
            justifyContent: "center",
            alignItems: "center",
          }}
          onPress={() => setPreviewUri(null)}
        >
          <Image
            source={{ uri: previewUri! }}
            style={{
              width: "90%",
              height: "70%",
              resizeMode: "contain",
            }}
          />
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingCenter: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8F9FB",
  },
});
