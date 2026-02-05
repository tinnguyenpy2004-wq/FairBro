import React from 'react';
import {
    View, StyleSheet, TouchableOpacity, ScrollView,
    SafeAreaView,
} from 'react-native';
import { Text } from '../atoms/Text/Text';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';

export function SubscriptionTemplate({ color, features, onSubscribe, onShare, onBack }: any) {
    return (
        <SafeAreaView style={[styles.container, { backgroundColor: color.background }]}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Nút đóng */}
                <TouchableOpacity onPress={onBack} style={styles.closeBtn}>
                    <MaterialCommunityIcons name="close" size={28} color={color.text} />
                </TouchableOpacity>

                {/* Tiêu đề */}
                <View style={styles.header}>
                    <Text style={[styles.title, { color: color.text }]}>
                        Nâng cấp FairBro Premium
                    </Text>
                    {/* <Text style={[styles.subTitle, { color: color.text }]}>
                        upload ảnh chi tiêu 
                    </Text> */}
                </View>

                {/* Bảng so sánh */}
                <View style={[styles.tableCard, { backgroundColor: color.card }]}>
                    {/* Header Bảng */}
                    <View style={styles.tableHeader}>
                        <View style={{ flex: 1.5 }} />
                        <Text style={[styles.columnLabel, { color: '#E67E22' }]}>Nâng cao</Text>
                        <Text style={[styles.columnLabel, { color: color.subText }]}>Cơ bản</Text>
                    </View>

                    {/* Danh sách tính năng */}
                    {features.map((item: any, index: number) => (
                        <View
                            key={index}
                            style={[
                                styles.tableRow,
                                { borderBottomColor: color.border, borderBottomWidth: index === features.length - 1 ? 0 : 1 }
                            ]}
                        >
                            <View style={{ flex: 1.5 }}>
                                <Text style={[styles.featureText, { color: color.text }]}>{item.label}</Text>
                            </View>
                            <View style={styles.iconCell}>
                                <MaterialCommunityIcons name="check-circle" size={24} color="#E67E22" />
                            </View>
                            <View style={styles.iconCell}>
                                <MaterialCommunityIcons name="close" size={24} color="#94A3B8" />
                            </View>
                        </View>
                    ))}
                </View>

                {/* Nút hành động */}
                <View style={styles.footer}>
                    <View style={styles.buttonRow}>
                        <TouchableOpacity
                            onPress={onShare}
                            style={[styles.shareBtn, { backgroundColor: color.input }]}
                        >
                            <Text style={[styles.shareBtnText, { color: color.text }]}>Trở lại</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={onSubscribe}
                            style={[styles.primaryBtn, { backgroundColor: '#E67E22' }]}
                        >
                            <Text style={styles.primaryBtnText}>Đăng ký</Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={[styles.note, { color: color.subText }]}>
                        Sau khi thời gian dùng thử miễn phí kết thúc phí thanh toán hàng tháng là 59.000 đ
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    closeBtn: { padding: 16 },
    header: { paddingHorizontal: 30, alignItems: 'center', marginVertical: 20 },
    title: { fontSize: 24, fontWeight: '800', textAlign: 'center', lineHeight: 32 },
    subTitle: { fontSize: 24, fontWeight: '800', textAlign: 'center' },
    tableCard: { margin: 16, borderRadius: 16, paddingVertical: 10, elevation: 2 },
    tableHeader: { flexDirection: 'row', paddingVertical: 15, paddingHorizontal: 15 },
    columnLabel: { flex: 1, textAlign: 'center', fontWeight: 'bold', fontSize: 16 },
    tableRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, paddingHorizontal: 15 },
    featureText: { fontSize: 14, fontWeight: '600', lineHeight: 20 },
    iconCell: { flex: 1, alignItems: 'center' },
    footer: { padding: 16, marginTop: 10 },
    buttonRow: { flexDirection: 'row', gap: 10, marginBottom: 15 },
    shareBtn: { flex: 1, height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 10 },
    shareBtnText: { fontWeight: 'bold', textAlign: 'center', fontSize: 14 },
    primaryBtn: { flex: 1.2, height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    primaryBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 14, textAlign: 'center' },
    note: { textAlign: 'center', fontSize: 12, paddingHorizontal: 20, lineHeight: 18 }
});