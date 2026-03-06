import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Animated, { FadeInDown, FadeOutUp, LinearTransition, Easing } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../atoms/Text/Text';
import { Button } from '../atoms/Button/Button';
import { Input } from '../atoms/Input/Input';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLanguageStore } from '@/services/store/language.store';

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
  categories,
  loadingCategories,
}: Props & { categories: any[]; loadingCategories: boolean }) {

  const getCategoryColor = (name: string) => {
    const n = name.trim().toLowerCase();
    if (n.includes('chuyến đi') || n.includes('trip')) return '#3B82F6'; // Blue
    if (n.includes('nhà chung') || n.includes('home')) return '#F97316'; // Orange
    if (n.includes('cặp đôi') || n.includes('couple')) return '#EC4899'; // Pink
    if (n.includes('sự kiện') || n.includes('event')) return '#8B5CF6'; // Purple
    if (n.includes('dự án') || n.includes('project')) return '#10B981'; // Green
    return '#64748B'; // Gray default
  };

  const getCategoryIcon = (name: string): string => {
    const n = name.trim().toLowerCase();
    if (n.includes('chuyến đi') || n.includes('trip')) return 'airplane';
    if (n.includes('nhà chung') || n.includes('home')) return 'home';
    if (n.includes('cặp đôi') || n.includes('couple')) return 'heart';
    if (n.includes('sự kiện') || n.includes('event')) return 'calendar-star';
    if (n.includes('dự án') || n.includes('project')) return 'briefcase';
    return 'dots-horizontal';
  };

  const t = useLanguageStore((s) => s.t);

  const getTranslatedCategoryName = (name: string) => {
    const n = name.trim().toLowerCase();
    switch (n) {
      case 'chuyến đi': return t.category?.trip || "Chuyến đi";
      case 'nhà chung': return t.category?.home_sharing || "Nhà chung";
      case 'cặp đôi': return t.category?.couple || "Cặp đôi";
      case 'sự kiện': return t.category?.event || "Sự kiện";
      case 'dự án': return t.category?.project || "Dự án";
      case 'other':
      case 'khác': return t.category?.other || "Khác";
      default: return name;
    }
  };

  const handleSelectCategory = (id: string) => {
    setForm({ ...form, selectedCategoryId: id, customType: '' });
  };

  const handleSelectOther = () => {
    setForm({ ...form, selectedCategoryId: 'OTHER' });
  };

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
              {t.navigation?.create_group || "Tạo nhóm mới"}
            </Text>
            <View style={{ width: 28 }} />
          </View>

          <View style={styles.form}>
            {/* NAME */}
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: color.text }]}>{t.create_group?.group_name_label || "Tên nhóm *"}</Text>
              <Text style={{ color: color.subText, fontSize: 12 }}>
                {form.name.length}/50
              </Text>
            </View>
            <Input
              placeholder={t.create_group?.group_name_placeholder || "Ví dụ: Da Lat Trip 2024"}
              value={form.name}
              onChangeText={(v: string) => setForm({ ...form, name: v })}
              maxLength={50}
              style={{ fontSize: 14 }}
            />

            {/* DESCRIPTION */}
            <View style={styles.labelRow}>
              <Text style={[styles.label, { marginTop: 12, color: color.text }]}>{t.create_group?.description_label || "Mô tả"}</Text>
              <Text style={{ marginTop: 12, color: color.subText, fontSize: 12 }}>
                {form.description.length}/100
              </Text>
            </View>
            <Input
              placeholder={t.create_group?.description_placeholder || "Chuyến đi 3 ngày 2 đêm..."}
              value={form.description}
              onChangeText={(v: string) => setForm({ ...form, description: v })}
              maxLength={100}
              style={{ fontSize: 14 }}
            />

            {/* CATEGORIES GRID */}
            <Text style={[styles.label, { marginTop: 12, color: color.text }]}>{t.create_group?.category_label || "Loại nhóm"}</Text>
            <View style={styles.typeGrid}>
              {loadingCategories ? (
                 <Text style={{color: color.subText}}>{t.common?.waiting || "Đang tải..."}</Text>
              ) : (
                <>
                  {(categories || []).map((cat) => {
                    const isActive = form.selectedCategoryId === cat.id;
                    const catColor = getCategoryColor(cat.name);
                    
                    return (
                      <TouchableOpacity
                        key={cat.id}
                        onPress={() => handleSelectCategory(cat.id)}
                        style={[
                          styles.typeCard,
                          {
                            borderColor: isActive ? catColor : color.border,
                            backgroundColor: isActive ? `${catColor}15` : (color.background === '#F1F5F9' || color.background === '#F8F9FB' ? '#FFFFFF' : 'transparent'), // Use white for light mode inactive
                          },
                        ]}
                      >
                        <MaterialCommunityIcons
                          name={getCategoryIcon(cat.name) as any}
                          size={32}
                          color={isActive ? catColor : color.subText}
                        />
                        <Text
                          style={{
                            marginTop: 8,
                            color: isActive ? catColor : color.subText, // Gray when inactive, Colored when active
                            fontWeight: isActive ? '700' : '400',
                          }}
                        >
                          {getTranslatedCategoryName(cat.name)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                  
                  {/* OTHER OPTION */}
                  <TouchableOpacity
                    onPress={handleSelectOther}
                    style={[
                      styles.typeCard,
                      {
                        borderColor: form.selectedCategoryId === 'OTHER' ? color.primary : color.border,
                        backgroundColor: form.selectedCategoryId === 'OTHER' ? `${color.primary}15` : (color.background === '#F1F5F9' || color.background === '#F8F9FB' ? '#FFFFFF' : 'transparent'),
                      },
                    ]}
                  >
                     <MaterialCommunityIcons 
                        name="pencil-plus-outline" 
                        size={32} 
                        color={form.selectedCategoryId === 'OTHER' ? color.primary : color.subText} // Gray when inactive
                     />
                    <Text
                      style={{
                        marginTop: 8,
                        color: form.selectedCategoryId === 'OTHER' ? color.primary : color.subText,
                        fontWeight: form.selectedCategoryId === 'OTHER' ? '700' : '400',
                      }}
                    >
                      {t.create_group?.group_category_other || "Khác"}
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </View>

            {/* CUSTOM TYPE INPUT */}
            {form.selectedCategoryId === 'OTHER' && (
              <Animated.View 
                entering={FadeInDown.duration(300).easing(Easing.out(Easing.quad))} 
                exiting={FadeOutUp.duration(300).easing(Easing.out(Easing.quad))}
                layout={LinearTransition.duration(300)}
                style={{ marginTop: 12, overflow: 'hidden' }}
              >
                  <Text style={[styles.label, { marginBottom: 8, color: color.text }]}>{t.create_group?.custom_group_type_label || "Tên loại nhóm"}</Text>
                  <Input
                    placeholder={t.create_group?.custom_group_type_placeholder || "Ví dụ: Team Building, Đám cưới..."}
                    value={form.customType}
                    onChangeText={(v: string) => setForm({ ...form, customType: v })}
                    style={{ fontSize: 14 }}
                  />
              </Animated.View>
            )}

            {/* MEMBERS SECTION WRAPPER */}
            <Animated.View layout={LinearTransition.duration(300)} style={{ gap: 12 }}>
              <Text style={[styles.label, { marginTop: 12, color: color.text }]}>{t.create_group?.members_label || "Thành viên"}</Text>
              {members.map((m: string, i: number) => (
                <Input
                  key={i}
                  placeholder={`${t.create_group?.member_name_placeholder || "Tên thành viên"} ${i + 1}`}
                  value={m}
                  onChangeText={(v: string) => {
                    const next = [...members];
                    next[i] = v;
                    setMembers(next);
                  }}
                  style={{ fontSize: 14 }}
                />
              ))}

              <TouchableOpacity onPress={onAddMember}>
                <Text style={{ color: color.primary }}>{t.create_group?.add_member || "+ Thêm thành viên"}</Text>
              </TouchableOpacity>

              <Button
                title={loading ? (t.create_group?.creating_btn || 'Đang tạo nhóm...') : (t.create_group?.create_btn || 'Bắt đầu ngay')}
                onPress={onSubmit}
                disabled={loading}
              />
            </Animated.View>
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
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  typeCard: {
    width: '48%',
    marginBottom: 12,
    height: 100, // Slightly taller
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
