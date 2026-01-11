import React, { useState } from 'react';
import { View, StyleSheet, FlatList, TextInput, Alert, TouchableOpacity } from 'react-native';
import { Text } from '../atoms/Text/Text';
import { Button } from '../atoms/Button/Button';
import { Input } from '../atoms/Input/Input';
import { PickerRow } from '../molecules/PickerRow/PickerRow';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GroupMember, Transaction, TransactionPayload } from '../../services/api/group.api';

interface Props {
  expenses: Transaction[];
  members: GroupMember[];
  currency: string;
  onAddTransaction: (payload: TransactionPayload) => Promise<void>;
}

export function AddExpenseTemplate({ expenses, members, currency, onAddTransaction }: Props) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleSubmit = async () => {
    const numAmount = parseFloat(amount);
    if (!title.trim() || isNaN(numAmount) || numAmount <= 0) {
      return Alert.alert("Thông tin trống", "Vui lòng nhập nội dung và số tiền hợp lệ.");
    }

    setIsAdding(true);
    try {
      
      const share = Math.floor(numAmount / members.length);
      const splits = members.map(m => ({ user_id: m.user_id, share_amount: share }));
      
      
      const diff = numAmount - (share * members.length);
      if (diff !== 0) splits[0].share_amount += diff;

      await onAddTransaction({
        title: title.trim(),
        amount: numAmount,
        currency,
        payer_id: members[0].user_id, 
        transaction_date: new Date().toISOString(),
        split_type: 'equal',
        splits
      });

      setTitle('');
      setAmount('');
    } catch (e) {
      // Lỗi đã Alert ở Screen
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <View style={styles.screen}>
      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
        renderItem={({ item }) => (
          <View style={styles.transItem}>
            <View style={styles.categoryCircle}>
              <Text style={{ fontSize: 20 }}>{item.category_icon || '💰'}</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.transTitle}>{item.title}</Text>
              <Text style={styles.transMeta}>{item.payer_name} • {item.category_name}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[styles.transAmount, { color: item.type === 'expense' ? '#1e293b' : '#10b981' }]}>
                {item.type === 'expense' ? '-' : '+'}{item.amount.toLocaleString()} {item.currency}
              </Text>
              {item.your_share && <Text style={styles.yourShare}>Góp: {item.your_share.toLocaleString()}</Text>}
            </View>
          </View>
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Khoản chi mới</Text>
              <Input 
                placeholder="Nội dung" 
                value={title}
                onChangeText={setTitle} 
                style={styles.inputStyle} 
              />
              <View style={styles.amountBox}>
                <Text style={styles.currencyLabel}>{currency === 'VND' ? '₫' : '$'}</Text>
                <TextInput 
                  style={styles.amountInput} 
                  placeholder="0" 
                  keyboardType="numeric" 
                  value={amount} 
                  onChangeText={setAmount} 
                />
              </View>
              <View style={styles.rowPicker}>
                <PickerRow label="Người trả" value="Bạn" icon="account-outline" />
                <PickerRow label="Chia cho" value="Cả nhóm" icon="account-group-outline" />
              </View>
              <Button 
                title={isAdding ? "Đang lưu..." : "✓ Thêm chi tiêu"} 
                onPress={handleSubmit} 
                disabled={isAdding}
                style={styles.addBtn} 
              />
            </View>
            <Text style={styles.sectionTitle}>Hoạt động gần đây</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8F9FB' },
  header: { paddingBottom: 10 },
  card: { backgroundColor: '#FFF', margin: 16, borderRadius: 20, padding: 20, elevation: 4, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#1e293b', marginBottom: 15 },
  inputStyle: { backgroundColor: '#f1f5f9', borderRadius: 12, marginBottom: 12 },
  amountBox: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  currencyLabel: { fontSize: 24, fontWeight: 'bold', color: '#3b82f6', marginRight: 10 },
  amountInput: { fontSize: 32, fontWeight: 'bold', color: '#0f172a', flex: 1 },
  rowPicker: { borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 10, marginBottom: 15 },
  addBtn: { backgroundColor: '#3b82f6', borderRadius: 12, height: 54 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1e293b', marginLeft: 16, marginBottom: 12 },
  transItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 15, marginHorizontal: 16, marginBottom: 10, borderRadius: 16 },
  categoryCircle: { width: 45, height: 45, borderRadius: 23, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  transTitle: { fontSize: 16, fontWeight: '600', color: '#1e293b' },
  transMeta: { fontSize: 12, color: '#94a3b8' },
  transAmount: { fontSize: 15, fontWeight: '700' },
  yourShare: { fontSize: 11, color: '#64748b', fontStyle: 'italic' }
});