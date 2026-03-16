import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  ActivityIndicator,
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Image,
  Text as RNText,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import { LoadingScreen } from "@/components/atoms/LoadingScreen/LoadingScreen";
import { Ionicons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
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
  updateTransactionApi,
} from "@/services/api/expense.api";
import { uploadTransactionAttachmentsApi } from "@/services/api/upload.api";
import { Category } from "@/domain/models/Category";
import { getCategoriesApi } from "@/services/api/category";
import * as ImagePicker from "expo-image-picker";
import { useColorScheme } from "nativewind";
import { Colors } from "@/constants/Colors";
import { hasProfanity } from "@/utils/profanityFilter";

export default function AddExpenseScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { groupId, transaction } = route.params;

  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const colors = Colors[isDark ? "dark" : "light"];

  const [data, setData] = useState<GroupDetailResponse | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [images, setImages] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [previewUri, setPreviewUri] = useState<string | null>(null);

  const t = useLanguageStore((s) => s.t);

  /* ================= FETCH DATA ================= */
  const fetchAllData = async () => {
  try {
    setLoading(true);

    // ────────────────────────────────────────────────
    // 0. Kiểm tra đầu vào quan trọng nhất
    // ────────────────────────────────────────────────
    console.log("=== FETCH START ===");
    console.log("groupId từ route.params:", groupId);
    console.log("transaction từ route.params:", transaction ? transaction.id : "không có");

    if (!groupId) {
      throw new Error("groupId không tồn tại hoặc undefined");
    }

    // ────────────────────────────────────────────────
    // 1. Lấy thông tin nhóm (bắt buộc)
    // ────────────────────────────────────────────────
    console.log(`Gọi API getGroupDetailApi với groupId = ${groupId}`);

    let groupRes;
    try {
      groupRes = await getGroupDetailApi(groupId);
      console.log("→ getGroupDetailApi THÀNH CÔNG");
      console.log("Group name:", groupRes.group?.name);
      console.log("Group id:", groupRes.group?.id);
      console.log("Số members:", groupRes.members?.length || 0);
      setData(groupRes);
    } catch (groupErr: any) {
      console.error("→ getGroupDetailApi THẤT BẠI");
      console.error("Lỗi chi tiết:", groupErr);

      // In các thông tin lỗi phổ biến nhất
      if (groupErr.response) {
        console.error("Status code:", groupErr.response.status);
        console.error("Response data:", groupErr.response.data);
        console.error("Message từ server:", groupErr.response.data?.message || groupErr.response.data?.detail);
      } else if (groupErr.request) {
        console.error("Không nhận được phản hồi từ server (network error?)");
      } else {
        console.error("Lỗi khác:", groupErr.message);
      }

      throw groupErr; // ném tiếp để vào catch ngoài
    }

    // ────────────────────────────────────────────────
    // 2. Lấy danh sách giao dịch (không bắt buộc)
    // ────────────────────────────────────────────────
    try {
      console.log(`Gọi getTransactionsApi cho group ${groupId}`);
      const transRes = await getTransactionsApi(groupId, 1, 20);

      // Vì API trả về Transaction[] trực tiếp
      const items: Transaction[] = Array.isArray(transRes) ? transRes : [];

      setTransactions(items);


    } catch (transErr: any) {
      console.warn("getTransactionsApi thất bại (không ảnh hưởng chính)");
      console.warn(transErr?.message || transErr);
      setTransactions([]);
    }

    // ────────────────────────────────────────────────
    // 3. Lấy danh mục (không bắt buộc)
    // ────────────────────────────────────────────────
 try {
  console.log("Bắt đầu gọi getCategoriesApi");
  console.log("Params:", { scope: "TRANS", page: 1, limit: 100 });

  const categoryRes = await getCategoriesApi({ scope: "TRANS", page: 1, limit: 100 });

  console.log("getCategoriesApi trả về:", categoryRes);
  console.log("Type của response:", typeof categoryRes);

   const categories = categoryRes;
   setCategories(categories);
} catch (catErr: any) {
  console.error("!!! getCategoriesApi LỖI !!!");
  console.error("Error message:", catErr.message);
  console.error("Error object:", catErr);
  if (catErr.response) {
    console.error("Status:", catErr.response.status);
    console.error("Server response:", catErr.response.data);
  }
  setCategories([]);
}

    
    console.log("=== FETCH HOÀN TẤT THÀNH CÔNG ===");
  } catch (err: any) {
    console.error("=== FETCH LỖI NẶNG ===");
    console.error("Lỗi chính:", err);

    let errorMessage = "Không thể tải thông tin nhóm";

    if (err.response) {
      const status = err.response.status;
      if (status === 401 || status === 403) {
        errorMessage = "Phiên đăng nhập hết hạn hoặc không có quyền truy cập";
      } else if (status === 404) {
        errorMessage = "Nhóm không tồn tại hoặc đã bị xóa";
      } else if (status >= 500) {
        errorMessage = "Lỗi máy chủ, vui lòng thử lại sau";
      }
    } else if (err.message.includes("groupId")) {
      errorMessage = "Dữ liệu nhóm không hợp lệ (groupId thiếu)";
    }

    Toast.show({
      type: "error",
      text1: "Lỗi",
      text2: errorMessage,
      visibilityTime: 5000,
    });
  } finally {
    setLoading(false);
    console.log("=== FETCH KẾT THÚC ===");
  }
};

  useFocusEffect(
    useCallback(() => {
      fetchAllData();
    }, [groupId])
  );

  /* ================= IMAGE PICKER PERMISSIONS ================= */
  useEffect(() => {
    (async () => {
      const { status: libraryStatus } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      const { status: cameraStatus } =
        await ImagePicker.requestCameraPermissionsAsync();

      if (libraryStatus !== "granted" || cameraStatus !== "granted") {
        Toast.show({
          type: "info",
          text1: "Quyền truy cập",
          text2: "Vui lòng cấp quyền để chọn ảnh",
        });
      }
    })();
  }, []);

  /* ================= IMAGE HANDLERS ================= */
  const pendingPickerRef = useRef<'camera' | 'library' | null>(null);

  // This effect fires AFTER showImageModal from the template has been set to false
  // and gives iOS time to fully dismiss the modal before presenting the system picker.
  useEffect(() => {
    if (pendingPickerRef.current) {
      const action = pendingPickerRef.current;
      pendingPickerRef.current = null;
      const timer = setTimeout(async () => {
        if (action === 'camera') {
          await doPickCamera();
        } else {
          await doPickLibrary();
        }
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [images]); // We use `images` as a stable dependency; the real trigger is the ref

  const pickImageLibrary = async () => {
    // Called from the modal button. We defer the actual picker launch.
    pendingPickerRef.current = 'library';
    // Force a re-render so the useEffect above runs after modal closes
    setImages(prev => [...prev]);
  };

  const pickImageCamera = async () => {
    pendingPickerRef.current = 'camera';
    setImages(prev => [...prev]);
  };

  const doPickLibrary = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        quality: 0.7,
      });
      if (!result.canceled) {
        setImages((prev) => [...prev, ...result.assets]);
      }
    } catch (err) {
      console.error('Library picker error:', err);
      Toast.show({ type: 'error', text1: 'Lỗi', text2: 'Không thể mở thư viện ảnh' });
    }
  };

  const doPickCamera = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [3, 4], // Helps hint the system camera (e.g., Samsung) & the cropper
        quality: 0.7,
      });
      if (!result.canceled) {
        setImages((prev) => [...prev, ...result.assets]);
      }
    } catch (err) {
      console.error('Camera picker error:', err);
      Toast.show({ type: 'error', text1: 'Lỗi', text2: 'Không thể mở camera' });
    }
  };

  const removeImage = (uri: string) => {
    setImages((prev) => prev.filter((img) => img.uri !== uri));
  };

  /* ================= CREATE / UPDATE TRANSACTION ================= */
  const handleAddTransaction = async (payload: TransactionPayload) => {
    if (!data?.group?.id) return;

    if (hasProfanity(payload.title)) {
      Toast.show({
        type: 'error',
        text1: t.common?.error || "Lỗi",
        text2: t.common?.profanity_expense_title || "Nội dung chi tiêu chứa từ ngữ không phù hợp. Vui lòng sửa lại.",
      });
      return;
    }

    try {
      let transactionId: string | undefined;

      if (transaction) {
        // Update
        await updateTransactionApi(transaction.id, payload);
        transactionId = transaction.id;
        Toast.show({
          type: "success",
          text1: "Thành công",
          text2: t.transaction?.update_success || "Cập nhật thành công",
        });
      } else {
        // Create
        const res = await createTransactionApi(data.group.id, payload);
        transactionId = res.id;

        // Upload images nếu có
        if (images.length > 0 && transactionId) {
          try {
            const files = images.map((img, index) => ({
              uri: img.uri,
              name: img.fileName || `receipt_${Date.now()}_${index}.jpg`,
              type: img.mimeType || "image/jpeg",
            }));
            await uploadTransactionAttachmentsApi(data.group.id, transactionId, files);
          } catch (uploadErr: any) {
            console.error("Upload failed:", uploadErr);
            Toast.show({
              type: "info",
              text1: "Đã lưu khoản chi",
              text2: "Tuy nhiên ảnh không tải lên được. Vui lòng thử lại sau.",
              visibilityTime: 4000
            });
            // Don't throw here, let it finish as success for creation
          }
        }

        if (!((images.length > 0 && transactionId) && false)) { // Dummy check to keep flow or just simplified
             Toast.show({
                type: "success",
                text1: "Thành công",
                text2: "Khoản chi đã được lưu!",
             });
        }
      }

      setImages([]);
      navigation.goBack();
    } catch (err: any) {
      // Logic for CREATION error only
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2:
          err?.response?.data?.message ||
          err?.response?.data?.detail?.[0]?.msg ||
          "Không thể lưu khoản chi",
      });
    }
  };

  /* ================= LOADING STATE ================= */
  if (loading || !data) {
    return (
      <LoadingScreen />
    );
  }

  /* ================= MAIN UI ================= */
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View
        style={{
          paddingTop: 40,
          paddingHorizontal: 4, 
          paddingBottom: 8,
          minHeight: 56 + 40, // minHeight + paddingTop
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: isDark ? "#1D2A3A" : "#FFFFFF",
          borderBottomWidth: 1,
          borderBottomColor: isDark ? "#334155" : "#F1F5F9",
          justifyContent: "center",
        }}
      >
        <View style={{position: 'absolute', left: 4, bottom: 0, height: 56, justifyContent: 'center', zIndex: 10}}>
           <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 4 }}>
             <Ionicons name="arrow-back" size={28} color={isDark ? "#F8FAFC" : "#0F172A"} />
           </TouchableOpacity>
        </View>
        
        <View style={{ alignItems: "center", justifyContent: 'center' }}>
          <RNText
            style={{
              fontSize: 20,
              fontWeight: "800",
              color: isDark ? "#F8FAFC" : "#0F172A",
            }}
          >
            {transaction
              ? t.transaction?.edit_title || "Chỉnh sửa khoản chi"
              : t.group_detail?.add_expense || "Thêm khoản chi"}
          </RNText>
          <RNText
            style={{ fontSize: 12, color: isDark ? "#94A3B8" : "#666" }}
          >
            {data.group.name}
          </RNText>
        </View>
      </View>

      <AddExpenseTemplate
        groupId={data.group.id}
        expenses={[]}
        members={Array.isArray(data.members) ? data.members : []}
        currency={data.group.currency || "VND"}
        categories={categories}
        onAddTransaction={handleAddTransaction}
        initialData={transaction}
        images={images}
        onPickLibrary={pickImageLibrary}
        onPickCamera={pickImageCamera}
        onPreviewImage={setPreviewUri}
        onRemoveImage={removeImage}
      />

      {/* Preview Image Modal */}
      <Modal visible={!!previewUri} transparent animationType="fade" onRequestClose={() => setPreviewUri(null)}>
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
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  loadingCenter: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});