import { formatCurrency } from '@/utils/formatCurrency';
import React, { useCallback, useState } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
  Alert
} from "react-native";
import { LoadingScreen } from "@/components/atoms/LoadingScreen/LoadingScreen";
import { useColorScheme } from "nativewind";
import { useNavigation, useRoute, useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { GroupDetailTemplate } from "@/components/templates/GroupDetailTemplate";
import { GroupBalanceScreen } from "@/components/screens/GroupBalanceScreen";
import { GroupPhotosScreen } from "@/components/screens/GroupPhotosScreen";
import ExpenseItem from "@/components/molecules/ExpenseItem/ExpenseItem";
import { Text as AppText } from "@/components/atoms/Text/Text"; // Fixed import
import { Colors } from "@/constants/Colors";
import {
  getGroupDetailApi,
  GroupDetailResponse,
  TabType,
  deleteGroupApi,
  leaveGroupApi
} from "@/services/api/group.api";
import { getTransactionsApi } from "@/services/api/expense.api";
import { getMySettlementsApi, confirmSettlementApi } from "@/services/api/settlement.api"; // Added imports
import { Transaction } from "@/domain/models/Expense";
import { Settlement } from "@/domain/models/Settlement"; // Added import
import { PaymentStatusCard } from "@/components/molecules/PaymentStatusCard"; // Added import
import Toast from "react-native-toast-message";
import { useLanguageStore } from "@/services/store/language.store";
import { useAuthStore } from "@/services/store/auth.store";
import { useBlockStore } from "@/services/store/block.store";

export default function GroupDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { groupId } = route.params;
  const { colorScheme } = useColorScheme(); // Using existing import or nativewind hook
  const isDark = colorScheme === 'dark';
  const theme = colorScheme || "dark";
  const color = Colors[theme];
  const t = useLanguageStore((s) => s.t);

  // Hide Parent Tab Bar
  // Hide Parent Tab Bar on Focus


  // Get Current User
  const currentUser = useAuthStore(s => s.user);
  const blockedUserIds = useBlockStore(s => s.blockedUserIds);

  const [tab, setTab] = useState<TabType>("expense");
  const [data, setData] = useState<GroupDetailResponse | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const [showNewMemberBanner, setShowNewMemberBanner] = useState(false);
  const [previousMembers, setPreviousMembers] = useState<any[]>([]);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [newMemberNames, setNewMemberNames] = useState<string[]>([]);
  const [hasDismissedBanner, setHasDismissedBanner] = useState(false);
  const [newMemberName, setNewMemberName] = useState<string>('');
  const [pendingSettlements, setPendingSettlements] = useState<Settlement[]>([]); // Added state
  const [showAllNotifications, setShowAllNotifications] = useState(false); // Collapsible state

  // Custom Modal State
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [confirmModalConfig, setConfirmModalConfig] = useState({
    title: "",
    message: "",
    confirmText: "",
    onConfirm: () => {},
  });

  // Calculate My Expenses
  const myExpenses = React.useMemo(() => {
    return transactions.reduce((sum, t) => {
      // Logic:
      // 1. If 'your_share' exists (I am a debtor in this transaction), use it.
      // 2. If 'your_share' is missing AND I am the payer:
      //    - This usually means the API didn't calculate my split.
      //    - Fallback: Assume EQUAL SPLIT -> Amount / Total Members.
      // 3. Otherwise 0.

      if (t.your_share !== undefined) {
        return sum + t.your_share;
      }

      // Fallback for Payer if API returns null/undefined for your_share
      if (t.payer_id === currentUser?.id && data?.members?.length) {
        return sum + (t.amount / data.members.length);
      }

      return sum;
    }, 0);
  }, [transactions, currentUser, data]);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [groupRes, transRes, settlementsRes] = await Promise.all([
        getGroupDetailApi(groupId),
        getTransactionsApi(groupId, 1, 50),
        getMySettlementsApi({ status: 'pending', group_id: groupId })
      ]);
      // Build blocked user names from the FULL member list (before filtering)
      const blockedUserNames = new Set<string>();
      if (groupRes && groupRes.members) {
        groupRes.members.forEach(m => {
          if (blockedUserIds.includes(m.user.id)) {
            blockedUserNames.add(m.user.name);
          }
        });
        // Filter out blocked users from member list
        groupRes.members = groupRes.members.filter(m => !blockedUserIds.includes(m.user.id));
      }
      setData(groupRes);
      
      // Filter out transactions created by blocked users (match by payer_id OR payer_name)
      const visibleTrans = transRes.filter(t => {
        if (t.payer_id && blockedUserIds.includes(t.payer_id)) return false;
        if (t.payer_name && blockedUserNames.has(t.payer_name)) return false;
        return true;
      });
      setTransactions(visibleTrans); 
      setPendingSettlements(settlementsRes.items || []); 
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
    }, [groupId, blockedUserIds])
  );

  React.useEffect(() => {
    if (data) {
      if (previousMembers.length > 0 || isFirstLoad) {
        const newMembers = data.members.filter(m => !previousMembers.some(pm => pm.user_id === m.user.id));
        if (newMembers.length > 0 && !hasDismissedBanner) {
          setShowNewMemberBanner(true);
          const latestMember = newMembers.sort((a, b) => new Date(b.joined_at).getTime() - new Date(a.joined_at).getTime())[0];
          setNewMemberNames([latestMember.user.name]);
          
          // Auto hide after 4 seconds
          setTimeout(() => {
            setShowNewMemberBanner(false);
          }, 4000);
        }
      }
      setPreviousMembers(data.members);
      if (isFirstLoad) setIsFirstLoad(false);
    }
  }, [data, currentUser]);

  const handleMenuAction = (action: 'share' | 'edit' | 'delete' | 'leave') => {
    setShowMenu(false);
    switch (action) {
      case 'share':
        // Pass group name for display in Share Screen
        navigation.navigate("GroupShare", { groupId, groupName: data?.group.name });
        break;
      case 'edit':
        navigation.navigate("GroupEdit", { groupId });
        break;
      case 'delete':
        setConfirmModalConfig({
          title: t.group_detail.delete_confirm_title,
          message: t.group_detail.delete_confirm_message,
          confirmText: "Xóa",
          onConfirm: async () => {
            try {
              setConfirmModalVisible(false);
              await deleteGroupApi(groupId);
              navigation.navigate("GroupList");
              Toast.show({ type: 'success', text1: t.group_detail.delete_success });
            } catch (e) { Toast.show({ type: 'error', text1: t.group_detail.delete_error }); }
          }
        });
        setConfirmModalVisible(true);
        break;
      case 'leave':
         setConfirmModalConfig({
          title: "Rời nhóm",
          message: "Bạn có chắc chắn muốn rời khỏi nhóm?",
          confirmText: "Rời nhóm",
          onConfirm: async () => {
               try {
                   setConfirmModalVisible(false);
                   await leaveGroupApi(groupId);
                   Toast.show({ type: "success", text1: "Đã rời nhóm" });
                   navigation.navigate("GroupList");
               } catch (err: any) {
                   const errorCode = err?.response?.data?.error_code;
                   let errorMsg = err?.response?.data?.message || "Không thể rời nhóm";
                   if (errorCode === 'ALREADY_LEFT_GROUP') errorMsg = "Bạn đã rời nhóm này rồi";
                   Toast.show({ type: "error", text1: "Lỗi", text2: errorMsg });
               }
          }
        });
        setConfirmModalVisible(true);
        break;
    }
  };

  const handleConfirmSettlement = async (id: string) => {
      try {
          await confirmSettlementApi(id, { action: 'confirm' });
          Toast.show({ type: 'success', text1: t.payment.confirm_success });
          fetchAllData();
      } catch (e) {
          Toast.show({ type: 'error', text1: t.payment.confirm_error });
      }
  };

  const handleDenySettlement = async (id: string) => {
      try {
          await confirmSettlementApi(id, { action: 'deny' });
          Toast.show({ type: 'success', text1: t.payment.deny_success });
          fetchAllData();
      } catch (e) {
          Toast.show({ type: 'error', text1: t.payment.deny_error });
      }
  };

  if (loading || !data) {
    return (
      <LoadingScreen />
    );
  }

  const renderContent = () => {
    if (tab === "balance") {
      return (
        <GroupBalanceScreen
          route={{ params: { groupId: data.group.id, members: data.members } }}
        />
      );
    }
    if (tab === "photos") {
      return <GroupPhotosScreen groupId={data.group.id} />;
    }

    // Default: Expense List
    return (
      <View style={{ flex: 1 }}>
        {/* NEW MEMBER BANNER */}
        {showNewMemberBanner && (
          <View style={{ backgroundColor: '#3B82F6', margin: 16, padding: 12, borderRadius: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <AppText style={{ color: '#fff', flex: 1 }}>
              {newMemberNames.join(', ')} {t.common.joined_group}
            </AppText>
            <TouchableOpacity onPress={() => {
              setShowNewMemberBanner(false);
              setHasDismissedBanner(true);
            }}>
              <Ionicons name="close" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        )}

        {/* SUMMARY SECTION */}
        <View style={{
          backgroundColor: isDark ? "#1E293B" : "#fff",
          margin: 16,
          marginTop: 16, // Added margin top to prevent overlap with header
          padding: 16,
          borderRadius: 16,
          flexDirection: 'row',
          justifyContent: 'space-between',
          elevation: 2,
          shadowColor: "#000",
          shadowOpacity: 0.05,
          shadowRadius: 5
        }}>
          <View>
            <AppText style={{ color: isDark ? "#94A3B8" : "#64748B", fontSize: 12, marginBottom: 4 }}>
              {t.group_detail.my_expenses || "My Expenses"}
            </AppText>
            <AppText style={{ color: isDark ? "#F8FAFC" : "#0F172A", fontSize: 20, fontWeight: 'bold' }}>
              {formatCurrency(myExpenses)}
            </AppText>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <AppText style={{ color: isDark ? "#94A3B8" : "#64748B", fontSize: 12, marginBottom: 4 }}>
              {t.group_detail.total_expenses || "Total Expenses"}
            </AppText>
            <AppText style={{ color: "#3B82F6", fontSize: 20, fontWeight: 'bold' }}>
              {formatCurrency(transactions.reduce((sum, t) => sum + t.amount, 0))}
            </AppText>
          </View>
        </View>

        <FlatList
          data={transactions}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
          refreshing={loading}
          onRefresh={fetchAllData}
          ListHeaderComponent={
            <View style={{ marginBottom: 12, marginHorizontal: 16 }}>
              {/* Payment Status Cards */}
              {pendingSettlements.length > 0 && (
                  <View style={{ marginBottom: 16 }}>
                      {/* Show limited items or all based on state */}
                      {(showAllNotifications ? pendingSettlements : pendingSettlements.slice(0, 2)).map(item => (
                          <PaymentStatusCard 
                              key={item.id}
                              settlement={item}
                              currentUserId={currentUser?.id || ""}
                              members={data?.members || []}
                              onConfirm={handleConfirmSettlement}
                              onDeny={handleDenySettlement}
                          />
                      ))}

                      {/* Toggle Button */}
                      {pendingSettlements.length > 2 && (
                          <TouchableOpacity 
                            onPress={() => setShowAllNotifications(!showAllNotifications)}
                            style={{ 
                                alignSelf: 'center', 
                                paddingVertical: 8, 
                                paddingHorizontal: 16,
                                backgroundColor: isDark ? '#334155' : '#F1F5F9',
                                borderRadius: 20
                            }}
                          >
                              <AppText style={{ color: color.subText, fontSize: 12, fontWeight: '600' }}>
                                  {showAllNotifications 
                                    ? t.common.collapse 
                                    : `${t.common.see_more} ${pendingSettlements.length - 2} ${t.common.others}`}
                              </AppText>
                          </TouchableOpacity>
                      )}
                  </View>
              )}

              <AppText style={{ fontSize: 16, fontWeight: '600', color: color.text }}>
                {t.group_detail.recent_activity}
              </AppText>
            </View>
          }
          ListEmptyComponent={
            <View style={{ alignItems: 'center', marginTop: 50 }}>
              <AppText style={{ color: color.subText }}>{t.group_detail.no_expenses || "Chưa có chi tiêu nào"}</AppText>
            </View>
          }
          renderItem={({ item }) => (
            <ExpenseItem
              title={item.title}
              paidBy={item.payer_name}
              amount={item.amount}
              currency={data.group.currency}
              date={new Date(item.transaction_date).toLocaleDateString("vi-VN")}
              categoryIcon={item.category_icon || "💰"}
              onPress={() => navigation.navigate("TransactionDetail", {
                transactionId: item.id,
                groupId,
                // Pass preview data to show immediately
                previewData: {
                  title: item.title,
                  amount: item.amount,
                  date: item.transaction_date,
                  category_icon: item.category_icon || "💰",
                  currency: data.group.currency,
                  payer_name: item.payer_name
                }
              })}
            />
          )}
        />


        {/* FAB */}
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: color.primary }]}
          onPress={() => navigation.navigate("AddExpense", { groupId: data.group.id })}
        >
          <Ionicons name="add" size={30} color="#fff" />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <GroupDetailTemplate
      title={data?.group.name || "Group Details"}
      tab={tab}
      onTabChange={setTab}
      onBack={() => navigation.goBack()}
      rightIcon={"dots-vertical"}
      onRightPress={() => setShowMenu(true)}
    >
      {renderContent()}

      {/* Header Menu Modal */}
      <Modal visible={showMenu} transparent animationType="fade" onRequestClose={() => setShowMenu(false)}>
        <TouchableOpacity
          style={styles.menuOverlay}
          activeOpacity={1}
          onPress={() => setShowMenu(false)}
        >
          <View style={[styles.menuContainer, { backgroundColor: isDark ? '#1E293B' : 'white' }]}>
            {/* Share */}
            {data?.group.owner_id === currentUser?.id && (
              <TouchableOpacity onPress={() => handleMenuAction('share')} style={styles.menuItem}>
                <Ionicons name="share-social-outline" size={20} color={color.text} />
                <AppText style={[styles.menuText, { color: color.text }]}>{t.common?.share || "Share"}</AppText>
              </TouchableOpacity>
            )}

            {/* Info/Edit for Everyone */}
            <TouchableOpacity onPress={() => handleMenuAction('edit')} style={styles.menuItem}>
              <Ionicons name={data?.group.owner_id === currentUser?.id ? "create-outline" : "information-circle-outline"} size={20} color={color.text} />
              <AppText style={[styles.menuText, { color: color.text }]}>
                {data?.group.owner_id === currentUser?.id ? (t.common?.edit || "Edit") : (t.group_settings?.title || "Thông tin nhóm")}
              </AppText>
            </TouchableOpacity>

            {/* Leave / Delete Group */}
            {data?.group.owner_id === currentUser?.id ? (
              <TouchableOpacity onPress={() => handleMenuAction('delete')} style={styles.menuItem}>
                <Ionicons name="trash-outline" size={20} color="#EF4444" />
                <AppText style={[styles.menuText, { color: "#EF4444" }]}>{t.group_settings?.delete_group || "Delete Group"}</AppText>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={() => handleMenuAction('leave')} style={styles.menuItem}>
                <Ionicons name="exit-outline" size={20} color="#EF4444" />
                <AppText style={[styles.menuText, { color: "#EF4444" }]}>{t.group_settings?.leave_group || "Rời Nhóm"}</AppText>
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Custom Confirmation Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={confirmModalVisible}
        onRequestClose={() => setConfirmModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="w-[85%] bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-xl">
            <AppText className="text-xl font-bold text-slate-900 dark:text-white mb-2 text-center">
              {confirmModalConfig.title}
            </AppText>
            <AppText className="text-base text-slate-600 dark:text-slate-300 mb-6 text-center">
              {confirmModalConfig.message}
            </AppText>
            <View className="flex-row justify-between gap-3">
              <TouchableOpacity 
                className="flex-1 py-3 rounded-xl items-center justify-center bg-slate-100 dark:bg-slate-700"
                onPress={() => setConfirmModalVisible(false)}
              >
                <AppText className="text-slate-700 dark:text-slate-50 font-semibold text-base">
                  {t.common.cancel}
                </AppText>
              </TouchableOpacity>
              <TouchableOpacity 
                className="flex-1 py-3 rounded-xl items-center justify-center bg-red-100 dark:bg-[#451a1a]"
                onPress={confirmModalConfig.onConfirm}
              >
                <AppText className="text-red-600 dark:text-red-300 font-semibold text-base">
                  {confirmModalConfig.confirmText}
                </AppText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </GroupDetailTemplate>
  );
}

const styles = StyleSheet.create({
  loadingCenter: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  fab: {
    position: "absolute",
    bottom: 24,
    // right: 24, 
    alignSelf: "center",
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    zIndex: 100,
  },
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.1)',
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
  },
  menuContainer: {
    width: 200,
    borderRadius: 12,
    marginTop: 60, // Adjust based on header height
    marginRight: 16,
    padding: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  menuText: {
    marginLeft: 12,
    fontSize: 16,
    fontWeight: '500',
  }
});
