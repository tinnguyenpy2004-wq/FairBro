import React, { useEffect, useState } from 'react';
import {View,StyleSheet,FlatList,TextInput,Alert,useColorScheme,TouchableOpacity,} from 'react-native';
import { Text } from '../atoms/Text/Text';
import { Button } from '../atoms/Button/Button';
import { Input } from '../atoms/Input/Input';
import { PickerRow } from '../molecules/PickerRow/PickerRow';
import { Colors } from '../../constants/Colors';
import {GroupMember} from '@/domain/models/Group';
import { useLanguageStore } from '@/services/store/language.store';
import { useAuthStore } from '@/services/store/auth.store';
import { Category } from '@/domain/models/Category';
import { Transaction, TransactionPayload } from '@/domain/models/Expense';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'react-native';

interface Props {
  groupId: string;
  expenses: Transaction[];
  members: GroupMember[];
  currency: string;
  categories: Category[];
  onAddTransaction: (payload: TransactionPayload) => Promise<void>;
  images: ImagePicker.ImagePickerAsset[];
  onPickImage: () => void;
  onPreviewImage: (uri: string) => void;
  onRemoveImage: (uri: string) => void;
}

export function AddExpenseTemplate({
  expenses,
  members,
  currency,
  categories,
  onAddTransaction,
  images, 
  onPickImage,
  onPreviewImage,
  onRemoveImage
}: Props) {
  const theme = useColorScheme() || 'dark';
  const color = Colors[theme];
  const t = useLanguageStore((s) => s.t);
  const currentUserName = useAuthStore(state => state.user?.name);

  // ✅ SAFE STATE
  const [payerId, setPayerId] = useState<string>('');
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [categoryId, setCategoryId] = useState<string | undefined>(undefined);
;

  // ✅ SYNC STATE WHEN MEMBERS LOADED
  useEffect(() => {
    if (members.length > 0) {
      setPayerId(members[0].user.id);
      setSelectedMemberIds(members.map(m => m.user.id));
    }
  }, [members]);

  useEffect(() => {
    (async () => {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Quyền bị từ chối',
          'Cần quyền truy cập ảnh để thêm hóa đơn'
        );
      }
    })();
  }, []);

  // ✅ LOADING GUARD
  if (members.length === 0) {
    return (
      <View style={[styles.screen, { backgroundColor: color.background }]}>
      </View>
    );
  }

  const handleSubmit = async () => {
    if (!members.length) return;

    const numAmount = parseFloat(amount);
    if (!title.trim() || isNaN(numAmount) || numAmount <= 0) {
      Alert.alert(t.common.error || "Error", t.common.enter_full_info || "Please enter all fields");
      return;
    }

    const participantIds =
      selectedMemberIds.length > 0
        ? selectedMemberIds
        : members.map(m => m.user.id);

    const baseShare = Math.floor(numAmount / participantIds.length);

    const splits = participantIds.map((userId, index) => ({
      user_id: userId,
      share_amount:
        index === 0
          ? baseShare + (numAmount - baseShare * participantIds.length)
          : baseShare,
    }));

    setIsAdding(true);
    try {
      await onAddTransaction({
        title: title.trim(),
        amount: numAmount,
        currency,
        payer_id: payerId,
        category_id: categoryId,
        transaction_date: new Date().toISOString(),
        split_type: 'equal',
        splits,
      });

      setTitle('');
      setAmount('');
      setCategoryId(undefined);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: color.background }]}>
      <FlatList
        data={expenses}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
        renderItem={({ item }) => (
          <View style={[styles.transItem, { backgroundColor: color.card }]}>
            <View
              style={[
                styles.categoryCircle,
                { backgroundColor: color.input },
              ]}
            >
             

              <Text style={{ fontSize: 20 }}>
                {item.category_icon || '💰'}
              </Text>
            </View>


            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.transTitle, { color: color.text }]}>
                {item.title}
              </Text>
              <Text style={[styles.transMeta, { color: color.subText }]}>
                {item.payer_name} • {item.category_name || "General"}
              </Text>
            </View>

            <View style={{ alignItems: 'flex-end' }}>
              {/* AMOUNT */}
              <Text
                style={[
                  styles.transAmount,
                  {
                    color:
                      item.type === 'expense'
                        ? color.text
                        : color.settlement,
                  },
                ]}
              >
                {item.type === 'expense' ? '-' : '+'}
                {item.amount.toLocaleString()} {item.currency}
              </Text>

              {/* YOUR SHARE */}
              {item.type === 'expense' && item.your_share !== undefined &&
                item.your_share > 0 && item.payer_name !== currentUserName &&(
                <Text
                  style={{
                    fontSize: 12,
                    color: color.subText,
                    marginTop: 2,
                  }}
                >
                  {t.balance.you_owe}:{' '}
                  {item.your_share.toLocaleString()} {item.currency}
                </Text>
              )}
            </View>


          </View>
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={[styles.card, { backgroundColor: color.card }]}>
              <View style={styles.cardHeader}>
                <Text style={[styles.cardTitle, { color: color.text }]}>
                  {t.group_detail.new_expense_title}
                </Text>
              </View>            

              <Input
                placeholder={t.group_detail.expense_content_placeholder}
                value={title}
                onChangeText={setTitle}
                style={{
                  backgroundColor: color.input,
                  color: color.text,
                }}
                placeholderTextColor={color.subText}
              />

              <View style={styles.amountBox}>
                <Text
                  style={[
                    styles.currencyLabel,
                    { color: color.primary },
                  ]}
                >
                  {currency === 'VND' ? '₫' : '$'}
                </Text>
                <TextInput
                  style={[
                    styles.amountInput,
                    { color: color.text },
                  ]}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={color.subText}
                  value={amount}
                  onChangeText={setAmount}
                />
              </View>

              {/* Category Selection */}
              <View style={styles.categoryRow}>
                <FlatList
                  data={categories}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item) => item.id}
                  contentContainerStyle={{ paddingHorizontal: 4 }}
                  renderItem={({ item }) => {
                    const selected = item.id === categoryId;
                    return (
                      <TouchableOpacity
                        onPress={() => setCategoryId(item.id)}
                        style={[
                          styles.categoryItem,
                          {
                            backgroundColor: selected
                              ? color.primary
                              : color.input,
                          },
                        ]}
                      >
                        <Text style={styles.categoryIcon}>
                          {item.icon}                          
                        </Text>
                      </TouchableOpacity>
                    );
                  }}
                />
              </View>
              {categoryId && (
                <Text
                  style={{
                    marginBottom: 12,
                    color: color.subText,
                    fontSize: 13,
                    marginLeft: 4,
                  }}
                >
                  {
                    categories?.find(c => c.id === categoryId)?.name
                  }
                </Text>
              )}
              {/* ===== IMAGE PICKER ===== */}
              <Text style={[styles.label, {color: color.text}]}>{t.group_detail.receipt_image || "Hóa đơn / Ảnh"}</Text>
              <View style={styles.imageRow}>
                  <TouchableOpacity style={[styles.imagePicker, {backgroundColor: color.input, borderColor: color.border}]} onPress={onPickImage}>
                    <MaterialCommunityIcons name="camera-plus" size={26} color={color.subText} />
                    <Text style={[styles.imageText, {color: color.subText}]}>{t.upload?.add_image || "Thêm ảnh"}</Text>
                  </TouchableOpacity>

                  {images.map((img) => (
                    <View key={img.uri} style={styles.imageWrapper}>
                      <TouchableOpacity onPress={() => onPreviewImage(img.uri)}>
                        <Image source={{ uri: img.uri }} style={styles.imagePreview} />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.removeBtn, {backgroundColor: color.card}]}
                        onPress={() =>
                          Alert.alert(
                            t.upload?.delete_confirm || "Xóa ảnh?",
                            t.upload?.delete_desc || "Bạn chắc chắn?",
                            [
                              { text: t.upload?.cancel || "Hủy", style: "cancel" },
                              { text: t.upload?.delete || "Xóa", style: "destructive", onPress: () => onRemoveImage(img.uri) },
                            ]
                          )
                        }
                      >
                        <MaterialCommunityIcons
                          name="close-circle"
                          size={24}
                          color="#ef4444"
                        />
                      </TouchableOpacity>
                    </View>
                  ))}
              </View>

              <View
                style={[
                  styles.rowPicker,
                  { borderTopColor: color.border },
                ]}
              >
                <PickerRow
                  label={t.group_detail.payer}
                  icon="account-outline"
                  value={
                    members.find(m => m.user.id === payerId)?.user.name || ''
                  }
                  options={members.map(m => ({
                    id: m.user.id,
                    label: m.user.name,
                  }))}
                  onSelect={(id) => setPayerId(id as string)}
                />

                <PickerRow
                  label={t.group_detail.split_with}
                  icon="account-group-outline"
                  value={`${selectedMemberIds.length > 0 ? selectedMemberIds.length : members.length} ${t.group_detail.people}`}
                  options={members.map(m => ({
                    id: m.user.id,
                    label: m.user.name,
                  }))}
                  multiple
                  selectedIds={selectedMemberIds}
                  onSelect={(ids) => setSelectedMemberIds(ids as string[])}
                />             
              </View>
               
   
              <Button
                title={isAdding ? '...' : `✓ ${t.group_detail.add_expense_btn}`}
                onPress={handleSubmit}
                disabled={isAdding}
                style={{ backgroundColor: color.primary }}
              />
            </View>
                    
            <Text
              style={[styles.sectionTitle, { color: color.text }]}
            >
              {t.group_detail.recent_activity}
            </Text>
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
    shadowRadius: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  cardTitle: { fontSize: 18, fontWeight: '700' },
  qrButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  amountBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  currencyLabel: {
    fontSize: 24,
    fontWeight: 'bold',
    marginRight: 10,
  },
  amountInput: { fontSize: 32, fontWeight: 'bold', flex: 1 },
  rowPicker: { borderTopWidth: 1, paddingTop: 10, marginBottom: 15 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 16,
    marginBottom: 12,
  },
  transItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 16,
  },
  categoryCircle: {
    width: 45,
    height: 45,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
  },
  transTitle: { fontSize: 16, fontWeight: '600' },
  transMeta: { fontSize: 12 },
  transAmount: { fontSize: 15, fontWeight: '700' },
  closeBtn: {
    marginTop: 14,
  },
  categoryRow: {
    marginBottom: 16,
  },
  categoryItem: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  categoryIcon: {
    fontSize: 25,
    textAlign: "center",
    includeFontPadding: false,
  },
  imageRow: {
  flexDirection: 'row',
  gap: 12,
  marginTop: 8,
  flexWrap: 'wrap',
},

imagePicker: {
  width: 80,
  height: 80,
  borderRadius: 12,
  borderWidth: 1,
  borderColor: '#CBD5E1',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#F8FAFC',
},

imageText: {
  fontSize: 11,
  color: '#64748B',
  marginTop: 4,
},

imagePreview: {
  width: 80,
  height: 80,
  borderRadius: 12,
},
label: { marginTop: 10, fontWeight: '600' },
imageWrapper: {
  position: "relative",
},

removeBtn: {
  position: "absolute",
  top: -6,
  right: -6,
  backgroundColor: "#fff",
  borderRadius: 12,
},

});
