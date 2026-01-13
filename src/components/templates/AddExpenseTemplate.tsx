import React, { useState } from 'react';
import { 
  View, 
  StyleSheet, 
  FlatList, 
  TextInput, 
  Alert, 
  useColorScheme 
} from 'react-native';
import { Text } from '../atoms/Text/Text';
import { Button } from '../atoms/Button/Button';
import { Input } from '../atoms/Input/Input';
import { PickerRow } from '../molecules/PickerRow/PickerRow';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GroupMember, Transaction, TransactionPayload } from '../../services/api/group.api';
import { Colors } from '../../constants/Colors';

interface Props {
  expenses: Transaction[];
  members: GroupMember[];
  currency: string;
  onAddTransaction: (payload: TransactionPayload) => Promise<void>;
}

export function AddExpenseTemplate({ expenses, members, currency, onAddTransaction }: Props) {
  // Lấy theme trực tiếp tại đây thay vì dùng Hook riêng
  const theme = useColorScheme() || 'dark';
  const color = Colors[theme];

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleSubmit = async () => {
    const numAmount = parseFloat(amount);
    if (!title.trim() || isNaN(numAmount) || numAmount <= 0) {
      return Alert.alert("Lỗi", "Vui lòng nhập đầy đủ thông tin.");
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
      // Lỗi đã được xử lý ở Screen
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: color.background }]}>
      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
        renderItem={({ item }) => (
          <View style={[styles.transItem, { backgroundColor: color.card }]}>
            <View style={[styles.categoryCircle, { backgroundColor: color.input }]}>
              <Text style={{ fontSize: 20 }}>{item.category_icon || '💰'}</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.transTitle, { color: color.text }]}>{item.title}</Text>
              <Text style={[styles.transMeta, { color: color.subText }]}>
                {item.payer_name} • {item.category_name}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[
                styles.transAmount, 
                { color: item.type === 'expense' ? color.text : color.settlement }
              ]}>
                {item.type === 'expense' ? '-' : '+'}{item.amount.toLocaleString()} {item.currency}
              </Text>
            </View>
          </View>
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={[styles.card, { backgroundColor: color.card }]}>
              <Text style={[styles.cardTitle, { color: color.text }]}>Khoản chi mới</Text>
              
              <Input 
                placeholder="Nội dung chi tiêu" 
                value={title}
                onChangeText={setTitle} 
                style={{ backgroundColor: color.input, color: color.text }} 
                placeholderTextColor={color.subText}
              />

              <View style={styles.amountBox}>
                <Text style={[styles.currencyLabel, { color: color.primary }]}>
                  {currency === 'VND' ? '₫' : '$'}
                </Text>
                <TextInput 
                  style={[styles.amountInput, { color: color.text }]} 
                  placeholder="0" 
                  placeholderTextColor={color.subText}
                  keyboardType="numeric" 
                  value={amount} 
                  onChangeText={setAmount} 
                />
              </View>

              <View style={[styles.rowPicker, { borderTopColor: color.border }]}>
                <PickerRow label="Người trả" value="Bạn" icon="account-outline" />
                <PickerRow label="Chia cho" value="Cả nhóm" icon="account-group-outline" />
              </View>

              <Button 
                title={isAdding ? "Đang lưu..." : "✓ Thêm chi tiêu"} 
                onPress={handleSubmit} 
                disabled={isAdding}
                style={{ backgroundColor: color.primary }} 
              />
            </View>
            <Text style={[styles.sectionTitle, { color: color.text }]}>Hoạt động gần đây</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingBottom: 10 },
  card: { 
    margin: 16, 
    borderRadius: 20, 
    padding: 20, 
    elevation: 4, 
    shadowColor: '#000', 
    shadowOpacity: 0.05, 
    shadowRadius: 10 
  },
  cardTitle: { fontSize: 18, fontWeight: '700', marginBottom: 15 },
  amountBox: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  currencyLabel: { fontSize: 24, fontWeight: 'bold', marginRight: 10 },
  amountInput: { fontSize: 32, fontWeight: 'bold', flex: 1 },
  rowPicker: { borderTopWidth: 1, paddingTop: 10, marginBottom: 15 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginLeft: 16, marginBottom: 12 },
  transItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 15, 
    marginHorizontal: 16, 
    marginBottom: 10, 
    borderRadius: 16 
  },
  categoryCircle: { 
    width: 45, 
    height: 45, 
    borderRadius: 23, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  transTitle: { fontSize: 16, fontWeight: '600' },
  transMeta: { fontSize: 12 },
  transAmount: { fontSize: 15, fontWeight: '700' },
});