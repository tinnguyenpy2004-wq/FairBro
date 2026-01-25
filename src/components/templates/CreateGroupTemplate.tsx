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
          <TouchableOpacity onPress={onBack}>
            <MaterialCommunityIcons name="close" size={28} color={color.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: color.text }]}>
            Tạo nhóm mới
          </Text>
          <View style={{ width: 28 }} />
        </View>

        <View style={styles.form}>
          <Text style={[styles.label, { color: color.subText }]}>Tên nhóm *</Text>
          <Input
            placeholder="Ví dụ: Da Lat Trip 2024"
            value={form.name}
            onChangeText={(v: string) => setForm({ ...form, name: v })}
          />

          <Text style={[styles.label, { marginTop: 12, color: color.text }]}>Mô tả</Text>
          <Input
            placeholder="Chuyến đi 3 ngày 2 đêm..."
            value={form.description}
            onChangeText={(v: string) => setForm({ ...form, description: v })}
          />

          <Text style={[styles.label, { marginTop: 12, color: color.text }]}>Loại nhóm</Text>
          <View style={styles.typeGrid}>
            {groupTypes.map((type) => (
              <TouchableOpacity
                key={type.id}
                onPress={() => setForm({ ...form, group_type: type.id })}
                style={[
                  styles.typeCard,
                  {
                    borderColor:
                      form.group_type === type.id
                        ? color.primary
                        : color.border,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name={type.icon as any}
                  size={24}
                  color={
                    form.group_type === type.id
                      ? color.primary
                      : color.subText
                  }
                />
                <Text style={{ marginTop: 4, color: color.text }}>{type.label}</Text>
              </TouchableOpacity>
            ))}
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
  label: { fontSize: 13, fontWeight: '600' },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  typeCard: {
    width: '48%',
    height: 90,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
