import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48 - 16) / 2; // (Screen width - padding - gap) / 2

export const ThemeSelectionList: React.FC = () => {
  // Mock data cho các chủ đề background
  const backgroundThemes = [
    { id: '1', name: 'Bãi biển', color: '#4FC3F7', icon: '🏖️' },
    { id: '2', name: 'Núi đồi', color: '#81C784', icon: '⛰️' },
    { id: '3', name: 'Thành phố', color: '#9575CD', icon: '🏙️' },
    { id: '4', name: 'Rừng rậm', color: '#4DB6AC', icon: '🌲' },
    { id: '5', name: 'Sa mạc', color: '#FFD54F', icon: '🏜️' },
    { id: '6', name: 'Hàng không', color: '#64B5F6', icon: '✈️' },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          <Text style={styles.backIcon}>{'<'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Giao diện và phông nền</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Section 1: Giao diện (Light/Dark/System) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Giao diện</Text>
          <View style={styles.modeContainer}>
            {/* Card: Sáng */}
            <View style={styles.modeItem}>
              <View style={[styles.modePreview, styles.modeLight]}>
                <View style={styles.previewLine} />
                <View style={[styles.previewLine, { width: '60%' }]} />
                <View style={[styles.previewButton, { backgroundColor: '#DDD' }]} />
              </View>
              <View style={styles.radioRow}>
                <View style={styles.radioCircle} />
                <Text style={styles.modeLabel}>Sáng</Text>
              </View>
            </View>

            {/* Card: Tối (Selected) */}
            <View style={styles.modeItem}>
              <View style={[styles.modePreview, styles.modeDark, styles.selectedBorder]}>
                <View style={[styles.previewLine, { backgroundColor: '#555' }]} />
                <View style={[styles.previewLine, { width: '60%', backgroundColor: '#555' }]} />
                <View style={[styles.previewButton, { backgroundColor: '#4A6CFA' }]} />
              </View>
              <View style={styles.radioRow}>
                <View style={styles.radioCircleSelected}>
                  <View style={styles.radioDot} />
                </View>
                <Text style={styles.modeLabel}>Tối</Text>
              </View>
            </View>

            {/* Card: Hệ thống */}
            <View style={styles.modeItem}>
              <View style={[styles.modePreview, styles.modeSystem]}>
                <View style={styles.halfLight} />
                <View style={styles.halfDark} />
              </View>
              <View style={styles.radioRow}>
                <View style={styles.radioCircle} />
                <Text style={styles.modeLabel}>Hệ thống</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Section 2: Đổi cỡ chữ */}
        <TouchableOpacity style={styles.rowItem}>
          <Text style={styles.rowText}>Đổi cỡ chữ</Text>
          <Text style={styles.chevron}>{'>'}</Text>
        </TouchableOpacity>

        {/* Section 3: Phông nền (Grid 6 cards) */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Phông nền ứng dụng</Text>
          <View style={styles.gridContainer}>
            {backgroundThemes.map((theme, index) => (
              <TouchableOpacity key={theme.id} style={styles.themeCard}>
                <View style={[styles.themePreview, { backgroundColor: theme.color }]}>
                  <Text style={{ fontSize: 32 }}>{theme.icon}</Text>
                  {/* Giả lập trạng thái selected cho item đầu tiên */}
                  {index === 0 && (
                    <View style={styles.checkMarkContainer}>
                      <Text style={styles.checkMark}>✓</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.themeName}>{theme.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  backIcon: {
    color: '#FFF',
    fontSize: 24,
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#4A6CFA', // Màu xanh dương chủ đạo
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  modeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modeItem: {
    alignItems: 'center',
    width: '30%',
  },
  modePreview: {
    width: '100%',
    aspectRatio: 1.3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 8,
    padding: 8,
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  selectedBorder: {
    borderColor: '#4A6CFA',
    borderWidth: 2,
  },
  modeLight: { backgroundColor: '#FFF' },
  modeDark: { backgroundColor: '#252535' },
  modeSystem: { backgroundColor: '#333', flexDirection: 'row', padding: 0 },
  halfLight: { flex: 1, backgroundColor: '#FFF' },
  halfDark: { flex: 1, backgroundColor: '#252535' },
  previewLine: {
    height: 4,
    backgroundColor: '#EEE',
    marginBottom: 4,
    borderRadius: 2,
    width: '80%',
  },
  previewButton: {
    width: 16,
    height: 8,
    borderRadius: 4,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#666',
    marginRight: 6,
  },
  radioCircleSelected: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4A6CFA',
    marginRight: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4A6CFA',
  },
  modeLabel: {
    color: '#FFF',
    fontSize: 12,
  },
  rowItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A3E',
    marginBottom: 8,
  },
  rowText: {
    color: '#FFF',
    fontSize: 16,
  },
  chevron: {
    color: '#666',
    fontSize: 18,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  themeCard: {
    width: CARD_WIDTH,
    marginBottom: 16,
  },
  themePreview: {
    width: '100%',
    aspectRatio: 1.5, // Hình chữ nhật nằm ngang
    borderRadius: 12,
    marginBottom: 8,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  themeName: {
    color: '#A0A0B0',
    fontSize: 14,
    textAlign: 'center',
  },
  checkMarkContainer: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkMark: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
});