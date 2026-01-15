import React from 'react';
import { 
  View, StyleSheet, TextInput, TouchableOpacity, 
  ScrollView, KeyboardAvoidingView, Platform 
} from 'react-native';
import { Text } from '../atoms/Text/Text';
import { Button } from '../atoms/Button/Button';
import { Input } from '../atoms/Input/Input';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export function CreateGroupTemplate({ 
  color, form, setForm, loading, onSubmit, onBack 
}: any) {
  const groupTypes = [
    { id: 'trip', label: 'Chuyến đi', icon: 'airplane' },
    { id: 'home', label: 'Nhà chung', icon: 'home' },
    { id: 'couple', label: 'Cặp đôi', icon: 'heart' },
    { id: 'other', label: 'Khác', icon: 'dots-horizontal' },
  ];

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: color.background }]}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack}><MaterialCommunityIcons name="close" size={28} color={color.text} /></TouchableOpacity>
          <Text style={[styles.headerTitle, { color: color.text }]}>Tạo nhóm mới</Text>
          <View style={{ width: 28 }} />
        </View>

        <View style={styles.form}>
          {/* Tên nhóm */}
          <Text style={[styles.label, { color: color.subText }]}>Tên nhóm *</Text>
          <Input
            placeholder="Ví dụ: Da Lat Trip 2024"
            value={form.name}
            onChangeText={(val: string) => setForm({...form, name: val})}
            style={{ backgroundColor: color.input, color: color.text }}
          />

          {/* Mô tả */}
          <Text style={[styles.label, { color: color.subText, marginTop: 15 }]}>Mô tả</Text>
          <Input
            placeholder="Chuyến đi 3 ngày 2 đêm..."
            value={form.description}
            onChangeText={(val: string) => setForm({...form, description: val})}
            style={{ backgroundColor: color.input, color: color.text }}
          />

          {/* Loại nhóm */}
          <Text style={[styles.label, { color: color.subText, marginTop: 15 }]}>Loại nhóm</Text>
          <View style={styles.typeGrid}>
            {groupTypes.map((type) => (
              <TouchableOpacity 
                key={type.id}
                onPress={() => setForm({...form, group_type: type.id})}
                style={[
                  styles.typeCard, 
                  { backgroundColor: color.card, borderColor: form.group_type === type.id ? color.primary : color.border }
                ]}
              >
                <MaterialCommunityIcons 
                  name={type.icon as any} 
                  size={24} 
                  color={form.group_type === type.id ? color.primary : color.subText} 
                />
                <Text style={{ fontSize: 12, color: color.text, marginTop: 4 }}>{type.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Ngân sách & Tiền tệ */}
          <View style={{ flexDirection: 'row', gap: 15, marginTop: 15 }}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: color.subText }]}>Ngân sách</Text>
              <Input
                placeholder="5.000.000"
                keyboardType="numeric"
                value={form.budget}
                onChangeText={(val: string) => setForm({...form, budget: val})}
                style={{ backgroundColor: color.input, color: color.text }}
              />
            </View>
            <View style={{ width: 100 }}>
              <Text style={[styles.label, { color: color.subText }]}>Tiền tệ</Text>
              <View style={[styles.currencyBox, { backgroundColor: color.input }]}>
                <Text style={{ color: color.text, fontWeight: 'bold' }}>{form.currency}</Text>
              </View>
            </View>
          </View>

          <Button 
            title={loading ? "Đang tạo nhóm..." : "Bắt đầu ngay"} 
            onPress={onSubmit}
            disabled={loading}
            style={{ marginTop: 30, backgroundColor: color.primary, height: 54 }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, marginBottom: 20 },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  form: { marginTop: 10 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  typeGrid: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  rowGap: 12,
},

  typeCard: {
  width: '48%',
  height: 90,
  padding: 10,
  borderRadius: 12,
  borderWidth: 1.5,
  alignItems: 'center',
  justifyContent: 'center',
},

  currencyBox: { height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center' }
});