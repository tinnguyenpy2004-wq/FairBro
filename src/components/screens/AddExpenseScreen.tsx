import React, { useState, useCallback, useEffect } from "react";
import {
  ActivityIndicator,
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Image
} from "react-native";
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
import { Transaction, TransactionPayload } from "@/domain/models/Expense";
import {
  createTransactionApi,
  getTransactionsApi,
} from "@/services/api/expense.api";
import { uploadTransactionAttachmentsApi } from "@/services/api/upload.api";
import { Category } from "@/domain/models/Category";
import { getCategoriesApi } from "@/services/api/category";
import { GroupBalanceScreen } from "./GroupBalanceScreen";
import { GroupPhotosScreen } from "./GroupPhotosScreen";
import * as ImagePicker from "expo-image-picker";

export default function AddExpenseScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { groupId } = route.params;

  const [tab, setTab] = useState<TabType>("expense");
  const [data, setData] = useState<GroupDetailResponse | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [images, setImages] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [previewUri, setPreviewUri] = useState<string | null>(null);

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
      // 1. Create Transaction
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
      setImages([]); // Clear images
      fetchAllData();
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
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Toast.show({ type: "error", text1: "Cần quyền truy cập ảnh" });
      }
    })();
  }, []);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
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
      <View style={styles.loadingCenter}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  /* ================= UI ================= */

  return (
    <GroupDetailTemplate
      title={data?.group.name || "FairBro Group"}
      tab={tab}
      onTabChange={setTab}
      onBack={() => navigation.goBack()}
    >
      {tab === "expense" && (
        <AddExpenseTemplate
          groupId={data.group.id}
          expenses={transactions}
          members={data?.members || []}
          currency={data?.group.currency || "VND"}
          categories={categories}
          onAddTransaction={handleAddTransaction}
          images={images}
          onPickImage={pickImage}
          onPreviewImage={setPreviewUri}
          onRemoveImage={removeImage}
        />
      )}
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

      {tab === "photos" && <GroupPhotosScreen groupId={data.group.id} />}

      {tab === "balance" && (
        <GroupBalanceScreen
          route={{ params: { groupId: data.group.id, members: data.members } }}
        />
      )}

      {tab === "setting" && (
        <GroupDetail_SettingScreen
          groupData={data?.group}
          members={data?.members}
          onRefresh={fetchAllData}
        />
      )}
    </GroupDetailTemplate>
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
