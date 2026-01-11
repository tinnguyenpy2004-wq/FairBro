import React, { useState, useEffect } from 'react';
import { ActivityIndicator, View, StyleSheet, Alert } from 'react-native';
import { GroupDetailTemplate } from '../templates/GroupDetailTemplate';
import { GroupDetail_SettingScreen } from './GroupDetail_SettingScreen';
import { AddExpenseTemplate } from '../templates/AddExpenseTemplate';
import { 
  getGroupDetailApi, 
  getTransactionsApi,
  createTransactionApi,
  GroupDetailResponse, 
  Transaction,
  TabType, 
  TransactionPayload 
} from '../../services/api/group.api';

export function AddExpenseScreen() {
  const [tab, setTab] = useState<TabType>('expense');
  const [data, setData] = useState<GroupDetailResponse | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Hàm tải toàn bộ dữ liệu
  const fetchAllData = async () => {
    try {
      // Giả sử Group ID cố định hoặc lấy từ Navigation
      const groupId = 'g123-4567-89ab-cdef'; 
      const [groupRes, transRes] = await Promise.all([
        getGroupDetailApi(groupId),
        getTransactionsApi(groupId)
      ]);
      setData(groupRes);
      setTransactions(transRes);
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Xử lý thêm chi tiêu mới
  const handleAddTransaction = async (payload: TransactionPayload) => {
    if (!data?.group.id) return;
    try {
      await createTransactionApi(data.group.id, payload);
      Alert.alert("Thành công", "Khoản chi đã được lưu!");
      await fetchAllData(); // Refresh danh sách và thông tin nhóm
    } catch (err: any) {
      const msg = err.response?.data?.message || "Lỗi tạo chi tiêu";
      Alert.alert("Thất bại", msg);
      throw err;
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingCenter}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <GroupDetailTemplate
      title={data?.group.name || "FairBro Group"}
      tab={tab}
      onTabChange={setTab}
      onBack={() => console.log('Back')}
    >
      {tab === 'expense' && (
        <AddExpenseTemplate 
          expenses={transactions} 
          members={data?.members || []}
          currency={data?.group.currency || 'VND'}
          onAddTransaction={handleAddTransaction}
        />
      )}
      
      {tab === 'setting' && (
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
  loadingCenter: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F9FB' }
});