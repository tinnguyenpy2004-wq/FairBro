// src/components/templates/CreateGroupTemplate.tsx
import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../atoms/Text/Text';
import { Button } from '../atoms/Button/Button';
import { Input } from '../atoms/Input/Input';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface Props {
  color: any;
  form: any;
  setForm: any;
  members: string[];
  setMembers: React.Dispatch<React.SetStateAction<string[]>>;
  loading: boolean;
  onSubmit: () => void;
  onAddMember: () => void;
  onBack: () => void;
}

export function CreateGroupTemplate({
  color,
  form,
  setForm,
  members,
  setMembers,
  loading,
  onSubmit,
  onAddMember,
  onBack,
}: Props) {

  const groupTypes = [
    { id: 'trip', label: 'Chuyến đi', icon: 'airplane', color: '#3B82F6' },
    { id: 'home', label: 'Nhà chung', icon: 'home', color: '#F97316' },
    { id: 'couple', label: 'Cặp đôi', icon: 'heart', color: '#EC4899' },
    { id: 'other', label: 'Khác', icon: 'dots-horizontal', color: '#64748B' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: color.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onBack}>
              <MaterialCommunityIcons name="close" size={28} color={color.text} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: color.text }]}>
              Tạo nhóm mới
            </Text>
            <View style={{ width: 28 }} />
          </View>

          <View style={styles.form}>
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: color.text }]}>Tên nhóm *</Text>
              <Text style={{ color: color.subText, fontSize: 12 }}>
                {form.name.length}/50
              </Text>
            </View>
            <Input
              placeholder="Ví dụ: Da Lat Trip 2024"
              value={form.name}
              onChangeText={(v: string) => setForm({ ...form, name: v })}
              maxLength={50}
              inputStyle={{ fontSize: 14 }}
            />

            <View style={styles.labelRow}>
              <Text style={[styles.label, { marginTop: 12, color: color.text }]}>Mô tả</Text>
              <Text style={{ marginTop: 12, color: color.subText, fontSize: 12 }}>
                {form.description.length}/100
              </Text>
            </View>
            <Input
              placeholder="Chuyến đi 3 ngày 2 đêm..."
              value={form.description}
              onChangeText={(v: string) => setForm({ ...form, description: v })}
              maxLength={100}
              inputStyle={{ fontSize: 14 }}
            />

            <Text style={[styles.label, { marginTop: 12, color: color.text }]}>Loại nhóm</Text>
            <View style={styles.typeGrid}>
              {groupTypes.map((type) => {
                const isActive = form.group_type === type.id;
                const activeColor = type.color; // Use specific color for each type

                return (
                  <TouchableOpacity
                    key={type.id}
                    onPress={() => setForm({ ...form, group_type: type.id })}
                    style={[
                      styles.typeCard,
                      {
                        borderColor: isActive ? activeColor : color.border,
                        backgroundColor: isActive ? `${activeColor}10` : 'transparent', // Light background tint
                      },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={type.icon as any}
                      size={32} // Increased size
                      color={isActive ? activeColor : color.subText}
                    />
                    <Text
                      style={{
                        marginTop: 8,
                        color: isActive ? activeColor : color.text,
                        fontWeight: isActive ? '700' : '400',
                      }}
                    >
                      {type.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.label, { marginTop: 12, color: color.text }]}>Thành viên</Text>
            {members.map((m: string, i: number) => (
              <Input
                key={i}
                placeholder={`Tên thành viên ${i + 1}`}
                value={m}
                onChangeText={(v: string) => {
                  const next = [...members];
                  next[i] = v;
                  setMembers(next);
                }}
                inputStyle={{ fontSize: 14 }}
              />
            ))}

            <TouchableOpacity onPress={onAddMember}>
              <Text style={{ color: color.primary }}>+ Thêm thành viên</Text>
            </TouchableOpacity>

            <Button
              title={loading ? 'Đang tạo nhóm...' : 'Bắt đầu ngay'}
              onPress={onSubmit}
              disabled={loading}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 20 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  form: { gap: 12 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 16, fontWeight: '700' }, // Increased font size
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  typeCard: {
    width: '48%',
    height: 100, // Slightly taller
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
