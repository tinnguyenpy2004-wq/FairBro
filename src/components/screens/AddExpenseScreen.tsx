import React, { useState, useCallback } from "react";
import {
  ActivityIndicator,
  View,
  StyleSheet,
  Alert,
} from "react-native";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";

import { GroupDetailTemplate } from "../templates/GroupDetailTemplate";
import { GroupDetail_SettingScreen } from "./GroupDetail_SettingScreen";
import { AddExpenseTemplate } from "../templates/AddExpenseTemplate";

import {
  ApiTransaction,
  getGroupDetailApi,
  createTransactionApi,
  GroupDetailResponse,
  getTransactionsApi,
} from "@/services/api/group.api";
import { Transaction, TransactionPayload } from "@/domain/models/Group";


export default function AddExpenseScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { groupId } = route.params;

  const [tab, setTab] = useState<"expense" | "setting">("expense");
  const [data, setData] = useState<GroupDetailResponse | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAllData = async () => {
    try {
      setLoading(true);

      const [groupRes, transRes] = await Promise.all([
        getGroupDetailApi(groupId),
        getTransactionsApi(groupId, 1, 20),
      ]);

      setData(groupRes);
      setTransactions(transRes.transactions); 
    } catch (err) {
      Alert.alert("Lỗi", "Không thể tải dữ liệu nhóm");
    } finally {
      setLoading(false);
    }
  };



  useFocusEffect(
    useCallback(() => {
      fetchAllData();
    }, [groupId])
  );

  const handleAddTransaction = async (payload: TransactionPayload) => {
    if (!data?.group.id) return;

    try {
      await createTransactionApi(data.group.id, payload);
      Alert.alert("Thành công", "Khoản chi đã được lưu!");
      fetchAllData();
    } catch (err: any) {
      Alert.alert(
        "Lỗi",
        err?.response?.data?.message ||
          err?.response?.data?.detail?.[0]?.msg ||
          "Lỗi tạo chi tiêu"
      );
      throw err;
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingCenter}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <GroupDetailTemplate
      title={data?.group.name || "FairBro Group"}
      tab={tab}
      onTabChange={setTab}
      onBack={() => navigation.goBack()}
    >
      {tab === "expense" && (
        <AddExpenseTemplate
          expenses={transactions}
          members={data?.members || []}
          currency={data?.group.currency || "VND"}
          onAddTransaction={handleAddTransaction}
        />
      )}

      {tab === "setting" && (
        <GroupDetail_SettingScreen
          groupData={data?.group}
          members={data?.members}
        />
      )}
    </GroupDetailTemplate>
  );
}

/* ================= STYLE ================= */

const styles = StyleSheet.create({
  loadingCenter: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8F9FB",
  },
});
