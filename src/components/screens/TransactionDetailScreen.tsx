import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  Alert,
  Dimensions,
} from "react-native";
import { useRoute, useNavigation, useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { Text as AppText } from "@/components/atoms/Text/Text";
import { useColorScheme } from "nativewind";
import { getTransactionDetailApi, deleteTransactionApi } from "@/services/api/expense.api";
import Toast from "react-native-toast-message";
import { Colors } from "@/constants/Colors";
import { useLanguageStore } from "@/services/store/language.store";
import { formatCurrency } from "@/utils/formatCurrency";
import { CustomModal } from "@/components/molecules/CustomModal/CustomModal";
import { reportUserApi } from "@/services/api/user.api";

const { width } = Dimensions.get('window');

export default function TransactionDetailScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { transactionId, groupId, previewData } = route.params; 
  
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const colors = Colors[isDark ? "dark" : "light"];
  const t = useLanguageStore((s) => s.t);

  const [detail, setDetail] = useState<any>(null); 
  const [loading, setLoading] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  // Use Focus Effect to refresh
  useFocusEffect(
    useCallback(() => {
      fetchDetail();
    }, [transactionId])
  );

  // Hide Parent Tab Bar
  // Hide Parent Tab Bar


  const fetchDetail = async () => {
    try {
      // Don't set loading to true to avoid flickering on revisit, just silent update or initial load
      if (!detail) setLoading(true);
      const data = await getTransactionDetailApi(transactionId);
      setDetail(data);
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setShowMenu(false);
    // Navigate to AddExpense but with edit mode
    navigation.navigate("AddExpense", { 
        groupId, 
        transaction: detail // Pass the full detail object for filling form
    });
  };

  const handleDelete = () => {
    setShowMenu(false);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    setDeleteModalVisible(false);
    try {
      await deleteTransactionApi(transactionId);
      Toast.show({ type: "success", text1: t.transaction?.delete_success || "Deleted" });
      navigation.goBack();
    } catch (err) {
      Toast.show({ type: "error", text1: t.common.error });
    }
  };

  const handleReport = () => {
    setShowMenu(false);
    // Find who paid for this
    const payerId = detail?.payer?.id || previewData?.payer_id;
    if (!payerId) {
       Toast.show({ type: "error", text1: "Cannot identify user to report." });
       return;
    }

    setShowReportModal(true);
  }

  const confirmReport = async () => {
    const payerId = detail?.payer?.id || previewData?.payer_id;
    if (!payerId) return;

    setShowReportModal(false);
    try {
       await reportUserApi(payerId, "Inappropriate Transaction Details");
       Toast.show({ type: "success", text1: "Thành công", text2: "Chúng tôi sẽ xem xét trong 24h tới" });
    } catch (e) {
       Toast.show({ type: "error", text1: "Lỗi" });
    }
  };

  // Merge preview data with detail data
  const finalTitle = detail?.title || previewData?.title || "Expense";
  const finalAmount = detail?.amount ? parseFloat(detail.amount) : (previewData?.amount || 0);
  const finalDate = new Date(detail?.date || previewData?.date || Date.now()).toLocaleDateString("vi-VN", { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const finalIcon = detail?.category_icon || previewData?.category_icon || "💰";
  const finalPayerName = detail?.payer?.full_name || detail?.payer?.name || previewData?.payer_name || "Unknown";
  
  const splits = Array.isArray(detail?.splits) ? detail.splits : [];



  // Find first image for header display
  const headerImage = detail?.attachments?.find((att: any) => att.file_url || att.url);

  return (
    <View style={{ flex: 1, backgroundColor: isDark ? colors.background : "#F8FAFC" }} onStartShouldSetResponder={() => {
        if (showMenu) setShowMenu(false);
        return false;
    }}>
        {/* HEADER */}
        <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16, paddingTop: 60, zIndex: 10 }}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="arrow-back" size={24} color={isDark ? "#fff" : "#000"} />
            </TouchableOpacity>
            <View style={{ flex: 1, alignItems: 'flex-end', position: 'relative' }}>
                 <TouchableOpacity onPress={() => setShowMenu(!showMenu)} style={{ padding: 4 }}>
                    <Ionicons name="ellipsis-vertical" size={24} color={isDark ? "#fff" : "#000"} />
                 </TouchableOpacity>
                 
                 {/* MENU DROPDOWN */}
                 {showMenu && (
                     <View style={{
                         position: 'absolute',
                         top: 30,
                         right: 0,
                         backgroundColor: isDark ? colors.card : "#fff",
                         borderRadius: 8,
                         shadowColor: "#000",
                         shadowOffset: { width: 0, height: 2 },
                         shadowOpacity: 0.25,
                         shadowRadius: 3.84,
                         elevation: 5,
                         minWidth: 120,
                         padding: 4
                     }}>
                         <TouchableOpacity onPress={handleEdit} style={{ flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: isDark ? colors.border : "#F1F5F9" }}>
                             <Ionicons name="pencil" size={18} color={isDark ? "#fff" : "#333"} style={{ marginRight: 8 }} />
                             <AppText style={{ color: isDark ? "#fff" : "#333" }}>{t.transaction?.edit || "Edit"}</AppText>
                         </TouchableOpacity>
                         <TouchableOpacity onPress={handleReport} style={{ flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: isDark ? colors.border : "#F1F5F9" }}>
                             <Ionicons name="warning-outline" size={18} color="#F59E0B" style={{ marginRight: 8 }} />
                             <AppText style={{ color: "#F59E0B" }}>{t.group_settings?.report || "Báo cáo"}</AppText>
                         </TouchableOpacity>
                         <TouchableOpacity onPress={handleDelete} style={{ flexDirection: 'row', alignItems: 'center', padding: 12 }}>
                             <Ionicons name="trash" size={18} color="#EF4444" style={{ marginRight: 8 }} />
                             <AppText style={{ color: "#EF4444" }}>{t.transaction?.delete || "Delete"}</AppText>
                         </TouchableOpacity>
                     </View>
                 )}
            </View>
        </View>

        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
            
            {/* ICON & TITLE & IMAGE */}
            <View style={{ alignItems: 'center', marginBottom: 16 }}>
                <View style={{ width: 64, height: 64, backgroundColor: isDark ? colors.input : "#E2E8F0", borderRadius: 32, justifyContent: 'center', alignItems: 'center', marginBottom: 12 }}>
                    <AppText style={{ fontSize: 32 }}>{finalIcon}</AppText> 
                </View>
                <AppText style={{ fontSize: 24, fontWeight: 'bold', color: isDark ? "#fff" : "#000", marginBottom: 4, textAlign: 'center' }}>
                    {finalTitle}
                </AppText>
                <AppText style={{ fontSize: 14, color: isDark ? colors.subText : "#64748B", marginBottom: 8 }}>
                    {finalDate}
                </AppText>
                
                {/* HERO IMAGE */}
                {headerImage && (
                    <TouchableOpacity onPress={() => Toast.show({ text1: "Zoom coming soon" })}>
                        <Image 
                            source={{ uri: headerImage.file_url || headerImage.url }} 
                            style={{ 
                                width: width * 0.5, 
                                height: (width * 0.5) * 0.75, // Aspect ratio 4:3
                                borderRadius: 12,
                                backgroundColor: isDark ? colors.card : "#E2E8F0"
                            }} 
                            resizeMode="cover"
                        />
                    </TouchableOpacity>
                )}
            </View>

            {/* PAID BY */}
            <AppText style={[styles.sectionTitle, { color: isDark ? colors.subText : "#64748B" }]}>{t.group_detail?.payer || "Paid By"}</AppText>
            <View style={[styles.card, { backgroundColor: isDark ? colors.card : "#fff" }]}>
                <View style={styles.row}>
                    <View style={styles.userIcon}>
                        <AppText style={{ color: '#fff', fontWeight: 'bold' }}>
                            {finalPayerName.charAt(0)}
                        </AppText>
                    </View>
                    <View style={{ flex: 1 }}>
                        <AppText style={[styles.userName, { color: isDark ? "#fff" : "#000" }]}>
                            {finalPayerName}
                        </AppText>
                        <AppText style={{ fontSize: 12, color: "#64748B" }}>
                            {t.balance?.pay || "Paid"}
                        </AppText>
                    </View>
                    <AppText style={[styles.amount, { color: "#F97316" }]}>
                        {formatCurrency(finalAmount)}
                    </AppText>
                </View>
            </View>

            {/* PARTICIPANTS */}
            <AppText style={[styles.sectionTitle, { color: isDark ? colors.subText : "#64748B" }]}>{t.navigation?.expenses || "Participants"}</AppText>
            <View style={[styles.card, { backgroundColor: isDark ? colors.card : "#fff" }]}>
                {splits.length === 0 ? (
                    <AppText style={{ padding: 8, color: '#888' }}>
                       {loading ? "..." : t.group_detail?.no_expenses || "No info"}
                    </AppText>
                ) : (
                    splits.map((split: any, index: number) => (
                        <View key={index} style={[styles.row, { marginBottom: 12 }]}>
                             <View style={styles.userIcon}>
                                <AppText style={{ color: '#fff', fontWeight: 'bold' }}>
                                    {split.name?.charAt(0) || "U"}
                                </AppText>
                            </View>
                            <View style={{ flex: 1 }}>
                                <AppText style={[styles.userName, { color: isDark ? "#fff" : "#000" }]}>
                                    {split.name || "User"}
                                </AppText>
                            </View>
                            <AppText style={[styles.amount, { color: isDark ? "#fff" : "#000" }]}>
                                {formatCurrency(parseFloat(split.amount || "0"))}
                            </AppText>
                        </View>
                    ))
                )}
            </View>

            {/* OTHER ATTACHMENTS (if more than 1) */}
            {detail?.attachments && detail.attachments.length > 1 && (
                <>
                    <AppText style={[styles.sectionTitle, { color: isDark ? colors.subText : "#64748B" }]}>{t.transaction?.attachments || "Attachments"}</AppText>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                        {detail.attachments.filter((_:any, i:number) => i !== 0).map((att: any, index: number) => (
                          att.file_url || att.url ? (
                            <TouchableOpacity 
                              key={index} 
                              onPress={() => {
                                Toast.show({ text1: "Preview coming soon" })
                              }}
                            >
                                <Image 
                                    source={{ uri: att.file_url || att.url }}
                                    style={{ width: 80, height: 80, borderRadius: 8, marginRight: 8, marginBottom: 8, backgroundColor: isDark ? colors.input : "#E2E8F0" }}
                                    resizeMode="cover"
                                />
                            </TouchableOpacity>
                          ) : null
                        ))}
                    </View>
                </>
            )}

        </ScrollView>

        <CustomModal
            visible={deleteModalVisible}
            title={t.transaction?.delete_confirm || "Xóa chi tiêu?"}
            message={t.transaction?.delete_message || "Bạn có chắc chắn muốn xóa?"}
            confirmText={t.transaction?.delete || "Xóa"}
            cancelText={t.settings.cancel || "Hủy"}
            onConfirm={confirmDelete}
            onCancel={() => setDeleteModalVisible(false)}
        />

        <CustomModal
          visible={showReportModal}
          title={t.group_settings?.report || "Báo cáo"}
          message={t.group_settings?.report_desc || "Chi tiêu này chứa nội dung không phù hợp hoặc lăng mạ? Báo cáo sẽ được xử lý trong 24 giờ."}
          cancelText={t.group_settings?.cancel || "Bỏ qua"}
          confirmText={t.group_settings?.report || "Báo cáo"}
          onCancel={() => setShowReportModal(false)}
          onConfirm={confirmReport}
          isDestructive={true}
        />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 16,
  },
  card: {
    borderRadius: 16,
    padding: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#64748B',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
  },
  amount: {
    fontSize: 16,
    fontWeight: 'bold',
  }
});
