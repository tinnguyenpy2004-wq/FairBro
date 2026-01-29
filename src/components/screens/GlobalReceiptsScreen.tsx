import { formatCurrency } from '@/utils/formatCurrency';
import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Dimensions,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/atoms/Text/Text";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useColorScheme } from "nativewind";
import { LinearGradient } from "expo-linear-gradient";
import { getGroupsApi, Group } from "@/services/api/group.api";
import { getGroupAttachmentsApi, AttachmentItem } from "@/services/api/upload.api";
import { getTransactionsApi } from "@/services/api/expense.api";
import { Transaction } from "@/domain/models/Expense";
import { useLanguageStore } from "@/services/store/language.store";

const { width } = Dimensions.get("window");

interface EnrichedAttachment extends AttachmentItem {
  groupName: string;
  groupId: string;
  transactionTitle?: string;
  transactionAmount?: number;
  currency?: string;
  transactionDate?: string;
  payerName?: string;
}

export default function GlobalReceiptsScreen() {
  const navigation = useNavigation();
  const { colorScheme } = useColorScheme();
  const t = useLanguageStore((s) => s.t);
  
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [attachments, setAttachments] = useState<EnrichedAttachment[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null); // null = All
  const [selectedImage, setSelectedImage] = useState<EnrichedAttachment | null>(null);

  const fetchAllReceipts = async () => {
    try {
      const groupsRes = await getGroupsApi();
      setGroups(groupsRes || []);

      if (!groupsRes || groupsRes.length === 0) {
        setAttachments([]);
        return;
      }

      const allAttachments: EnrichedAttachment[] = [];

      // Fetch in parallel for each group
      await Promise.all(
        groupsRes.map(async (group) => {
          try {
            // 1. Fetch Attachments
            const attachRes = await getGroupAttachmentsApi(group.id, 1, 20); 
            if (!attachRes.data || attachRes.data.length === 0) return;

            // 2. Fetch Transactions (to map titles)
            const hasLinked = attachRes.data.some(a => a.transaction_id);
            let transactionMap = new Map<string, Transaction>();
            
            if (hasLinked) {
              const transRes = await getTransactionsApi(group.id, 1, 50); 
              transRes.transactions.forEach(tr => {
                transactionMap.set(tr.id, tr);
              });
            }

            // 3. Enrich Data
            const enriched = attachRes.data.map(att => {
              const tr = att.transaction_id ? transactionMap.get(att.transaction_id) : undefined;
              return {
                ...att,
                groupName: group.name,
                groupId: group.id,
                transactionTitle: tr?.title || "Không có tiêu đề",
                transactionAmount: tr?.amount,
                currency: tr?.currency,
                transactionDate: tr?.transaction_date,
                payerName: tr?.payer_name,
              };
            });

            allAttachments.push(...enriched);
          } catch (err) {
            console.error(`Failed to fetch data for group ${group.id}`, err);
          }
        })
      );

      // Sort by uploaded_at desc
      allAttachments.sort((a, b) => new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime());
      setAttachments(allAttachments);

    } catch (error) {
      console.error("Failed to fetch global receipts", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
        setLoading(true);
        fetchAllReceipts();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchAllReceipts();
  };

  const filteredAttachments = selectedGroupId 
    ? attachments.filter(a => a.groupId === selectedGroupId)
    : attachments;

  // Group by Date
  const groupedAttachments = useMemo(() => {
      const grouped: Record<string, EnrichedAttachment[]> = {};
      
      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      const todayStr = today.toDateString();
      const yesterdayStr = yesterday.toDateString();

      filteredAttachments.forEach(att => {
          const date = new Date(att.uploaded_at); // Or use transactionDate if preferred
          const dateStr = date.toDateString();
          
          let key = dateStr;
          if (dateStr === todayStr) key = "Hôm nay";
          else if (dateStr === yesterdayStr) key = "Hôm qua";
          else {
              // Format DD/MM or DD ThM
              const day = date.getDate().toString().padStart(2, '0');
              const month = (date.getMonth() + 1).toString().padStart(2, '0');
              key = `${day} Th${month}`; // e.g. 18 Th01
          }

          if (!grouped[key]) grouped[key] = [];
          grouped[key].push(att);
      });
      
      // We want to preserve sort order (which is by time desc), so we rely on the fact we iterate through sorted array
      // But Map or Object keys order isn't guaranteed. Better to use Array of { title, data }
      const sections: { title: string; data: EnrichedAttachment[] }[] = [];
      const keys = new Set<string>(); // To track unique keys in order
      
      filteredAttachments.forEach(att => {
        const date = new Date(att.uploaded_at);
        const dateStr = date.toDateString();

        let title = "";
          if (dateStr === todayStr) title = "Hôm nay";
          else if (dateStr === yesterdayStr) title = "Hôm qua";
          else {
              const day = date.getDate().toString().padStart(2, '0');
              const month = (date.getMonth() + 1).toString();
              title = `${day} Th${month}`;
          }

          if (!keys.has(title)) {
              keys.add(title);
              sections.push({ title, data: [] });
          }
          sections.find(s => s.title === title)?.data.push(att);
      });

      return sections;
  }, [filteredAttachments]);


  /* ================= RENDER ================= */

  if (loading && !refreshing) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50 dark:bg-slate-900">
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-gray-50 dark:bg-slate-900">
      {/* Header */}
      <View className="pt-4 pb-2 px-5 bg-white dark:bg-slate-900">
        <View className="flex-row justify-between items-center mb-4">
            <View className="flex-row items-center gap-3">
                <Image source={require('assets/logo_hd.png')} style={{width: 40, height: 40, borderRadius: 10}} />
                <Text className="text-3xl font-bold text-slate-900 dark:text-white">
                {t.gallery?.title || "Kho ảnh"}
                </Text>
            </View>
            {/* Removed Refresh Button as requested */}
            {/* <TouchableOpacity onPress={fetchAllReceipts} ... /> */}
        </View>

        {/* Group Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
            <TouchableOpacity 
                onPress={() => setSelectedGroupId(null)}
                className={`mr-3 px-4 py-1.5 rounded-full border ${!selectedGroupId ? 'bg-blue-600 border-blue-600' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700'}`}
            >
                <Text className={`font-medium ${!selectedGroupId ? 'text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                    {t.gallery?.all_groups || "Tất cả"}
                </Text>
            </TouchableOpacity>

            {groups.map(g => (
                <TouchableOpacity 
                    key={g.id}
                    onPress={() => setSelectedGroupId(g.id)}
                    className={`mr-3 px-4 py-1.5 rounded-full border ${selectedGroupId === g.id ? 'bg-blue-600 border-blue-600' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700'}`}
                >
                    <Text className={`font-medium ${selectedGroupId === g.id ? 'text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                        {g.name}
                    </Text>
                </TouchableOpacity>
            ))}
        </ScrollView>
      </View>

      <ScrollView 
        className="flex-1 px-4 pt-2"
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {groupedAttachments.map((section, index) => (
             <View key={index} className="mb-6">
                 <Text className="text-lg font-bold text-slate-700 dark:text-slate-300 mb-3 ml-1">
                     {section.title}
                 </Text>
                 <View className="flex-row flex-wrap gap-3">
                    {section.data.map((item) => (
                        <TouchableOpacity 
                            key={item.id}
                            onPress={() => setSelectedImage(item)}
                            style={{ width: '48%', marginBottom: 12 }} 
                            activeOpacity={0.8}
                        >
                            <View className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm border border-gray-100 dark:border-slate-700 h-64 relative">
                                <Image 
                                    source={{ uri: item.file_url }} 
                                    className="w-full h-full"
                                    style={{ resizeMode: 'cover' }}
                                />
                                <LinearGradient
                                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                                    style={StyleSheet.absoluteFill}
                                />
                                <View className="absolute bottom-3 left-3 right-3">
                                    <Text className="text-white font-bold text-sm mb-0.5" numberOfLines={2}>
                                        {item.transactionTitle}
                                    </Text>
                                    <Text className="text-white/80 text-xs" numberOfLines={1}>
                                        {t.gallery?.group_label}: {item.groupName}
                                    </Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                    ))}
                 </View>
             </View>
        ))}

         {filteredAttachments.length === 0 && (
             <View className="items-center mt-20">
                 <Ionicons name="images-outline" size={64} color="#94A3B8" />
                 <Text className="text-slate-400 mt-4 text-center">Chưa có ảnh nào</Text>
             </View>
         )}

      </ScrollView>

      {/* DETAIL MODAL */}
      <Modal
        visible={!!selectedImage}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSelectedImage(null)}
      >
        <View className="flex-1 bg-black/95 justify-center items-center relative">
             <TouchableOpacity 
                onPress={() => setSelectedImage(null)}
                className="absolute top-12 right-5 z-50 p-2 bg-white/20 dark:bg-white/10 rounded-full"
             >
                <Ionicons name="close" size={28} color="white" />
             </TouchableOpacity>

             {selectedImage && (
                 <View className="w-full h-full justify-center">
                    <Image 
                        source={{ uri: selectedImage.file_url }} 
                        style={{ width: width, height: width * 1.3, resizeMode: 'contain' }}
                    />
                    
                    <View className="absolute bottom-10 left-4 right-4 bg-white/95 dark:bg-slate-800/95 p-5 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg backdrop-blur-md">
                        <Text className="text-slate-900 dark:text-white font-bold text-xl mb-1">{selectedImage.transactionTitle}</Text>
                        
                        {selectedImage.transactionAmount !== undefined && (
                             <Text className="text-emerald-600 dark:text-emerald-400 font-bold text-2xl mb-3">
                                {formatCurrency(selectedImage.transactionAmount)} {selectedImage.currency}
                             </Text>
                        )}

                        <View className="flex-row items-center mb-1">
                             <Ionicons name="calendar-outline" size={16} color={colorScheme === 'dark' ? "#94A3B8" : "#64748B"} />
                             <Text className="text-slate-500 dark:text-slate-400 ml-2">
                                {selectedImage.transactionDate ? new Date(selectedImage.transactionDate).toLocaleDateString('vi-VN') : 'Unknown Date'}
                             </Text>
                        </View>
                        
                         <View className="flex-row items-center mb-1">
                             <Ionicons name="person-outline" size={16} color={colorScheme === 'dark' ? "#94A3B8" : "#64748B"} />
                             <Text className="text-slate-500 dark:text-slate-400 ml-2">
                                {t.gallery?.uploaded_by}: <Text className="text-slate-900 dark:text-white font-medium">{selectedImage.uploaded_by?.full_name || 'Unknown'}</Text>
                             </Text>
                        </View>

                        <View className="flex-row items-center">
                             <Ionicons name="people-outline" size={16} color={colorScheme === 'dark' ? "#94A3B8" : "#64748B"} />
                             <Text className="text-slate-500 dark:text-slate-400 ml-2">
                                {t.gallery?.group_label}: <Text className="text-slate-900 dark:text-white font-medium">{selectedImage.groupName}</Text>
                             </Text>
                        </View>
                    </View>
                 </View>
             )}
        </View>
      </Modal>

    </SafeAreaView>
  );
}
