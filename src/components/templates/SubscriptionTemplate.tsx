import React from 'react';
import {
    View, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator
} from 'react-native';
import { Text } from '../atoms/Text/Text';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';

export function SubscriptionTemplate({ color, features, currentPackage, isPurchasing, onSubscribe, onBack }: any) {
    return (
        <View style={[styles.container, { backgroundColor: color.background }]}>
            {/* Handle for ActionSheet feel */}
            <View style={styles.handleContainer}>
                <View style={[styles.handle, { backgroundColor: color.border }]} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Tiêu đề */}
                <View style={styles.header}>
                    <Text style={[styles.title, { color: color.text }]}>
                        Nâng cấp FairBro Premium
                    </Text>
                </View>

                {/* Bảng so sánh */}
                <View style={[styles.tableCard, { backgroundColor: color.card }]}>
                    {/* Header Bảng */}
                    <View style={styles.tableHeader}>
                        <View style={{ flex: 1.5 }} />
                        <View style={{ flex: 1, alignItems: 'center' }}>
                            <Text style={[styles.columnLabel, { color: '#E67E22' }]}>Nâng cao</Text>
                            <View style={styles.saleBadge}>
                                <Text style={styles.saleBadgeText}>-40%</Text>
                            </View>
                        </View>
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
                            onPress={onBack}
                            style={[styles.shareBtn, { backgroundColor: color.input }]}
                        >
                            <Text style={[styles.shareBtnText, { color: color.text }]}>Đóng</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={onSubscribe}
                            disabled={isPurchasing}
                            style={[styles.primaryBtn, { backgroundColor: isPurchasing ? '#F39C12' : '#E67E22' }]}
                        >
                            {isPurchasing ? (
                                <ActivityIndicator color="#FFF" />
                            ) : (
                                <Text style={styles.primaryBtnText}>
                                    {currentPackage ? `Đăng ký chỉ với ${currentPackage.product.priceString}` : 'Đang tải giá...'}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>

                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' },
    handleContainer: { width: '100%', alignItems: 'center', paddingTop: 12, paddingBottom: 8 },
    handle: { width: 40, height: 4, borderRadius: 2 },
    header: { paddingHorizontal: 30, alignItems: 'center', paddingBottom: 10, paddingTop: 10 },
    title: { fontSize: 22, fontWeight: '800', textAlign: 'center', lineHeight: 30 },
    subTitle: { fontSize: 24, fontWeight: '800', textAlign: 'center' },
    tableCard: { margin: 16, borderRadius: 16, paddingVertical: 10, elevation: 2 },
    tableHeader: { flexDirection: 'row', paddingVertical: 15, paddingHorizontal: 15 },
    columnLabel: { flex: 1, textAlign: 'center', fontWeight: 'bold', fontSize: 16 },
    tableRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, paddingHorizontal: 15 },
    featureText: { fontSize: 14, fontWeight: '600', lineHeight: 20 },
    iconCell: { flex: 1, alignItems: 'center' },
    footer: { padding: 16, marginTop: 10, paddingBottom: 30 },
    buttonRow: { flexDirection: 'row', gap: 10, marginBottom: 15 },
    shareBtn: { flex: 1, height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 10 },
    shareBtnText: { fontWeight: 'bold', textAlign: 'center', fontSize: 14 },
    primaryBtn: { flex: 1.2, height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    primaryBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 13, textAlign: 'center' },
    note: { textAlign: 'center', fontSize: 12, paddingHorizontal: 20, lineHeight: 18 },
    saleBadge: {
        backgroundColor: '#E74C3C',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
        marginTop: 4,
    },
    saleBadgeText: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
});