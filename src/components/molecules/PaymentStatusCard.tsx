import React from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import { Text } from '@/components/atoms/Text/Text';
import { Ionicons } from '@expo/vector-icons';
import { Settlement } from '@/domain/models/Settlement';
import { GroupMember } from '@/domain/models/Group';
import { useLanguageStore } from '@/services/store/language.store';

interface PaymentStatusCardProps {
  settlement: Settlement;
  currentUserId: string;
  members: GroupMember[];
  onConfirm: (id: string) => void;
  onDeny: (id: string) => void;
}

export const PaymentStatusCard: React.FC<PaymentStatusCardProps> = ({
  settlement,
  currentUserId,
  members,
  onConfirm,
  onDeny,
}) => {
  const t = useLanguageStore((s) => s.t);
  
  const isIncoming = settlement.to_user_id === currentUserId;
  const payer = members.find(m => m.user.id === settlement.from_user_id)?.user;
  const payee = members.find(m => m.user.id === settlement.to_user_id)?.user;
  
  // Requirement: "I want that to be the receiver's icon"
  const targetUser = payee; 
  
  const payerName = payer?.name || "Unknown";
  const payeeName = payee?.name || "Unknown";
  
  // Format Amount
  const amountStr = Math.round(Number(settlement.amount)).toLocaleString('en-US');

  return (
    <View className="bg-white dark:bg-slate-800 rounded-xl p-4 mb-3 shadow-sm border border-slate-100 dark:border-slate-700 flex-row items-center">
      {/* 1. Receiver's Avatar (Main Icon) */}
      <View className="mr-3 relative">
        {targetUser?.avatar_url ? (
          <Image 
            source={{ uri: targetUser.avatar_url }} 
            className="w-12 h-12 rounded-full border-2 border-slate-100 dark:border-slate-600" 
          />
        ) : (
          <View className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-full justify-center items-center border-2 border-slate-100 dark:border-slate-600">
            <Text className="font-bold text-slate-500 text-lg">
              {targetUser?.name?.charAt(0).toUpperCase() || "?"}
            </Text>
          </View>
        )}
        
        {/* Type Badge (Small Icon overlay) */}
        <View className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full justify-center items-center border border-white dark:border-slate-800 ${isIncoming ? 'bg-emerald-500' : 'bg-orange-400'}`}>
             <Ionicons 
                name={isIncoming ? "arrow-down" : "arrow-up"} 
                size={10} 
                color="white" 
             />
        </View>
      </View>

      {/* 2. Content */}
      <View className="flex-1 mr-2">
        <Text className="text-slate-800 dark:text-white text-sm" numberOfLines={2}>
            {isIncoming ? (
                <Text>
                    <Text className="font-bold">{payerName}</Text> {t.payment.paid_you}
                </Text>
            ) : (
                <Text>
                    {t.payment.you_paid} <Text className="font-bold">{payeeName}</Text>
                </Text>
            )}
        </Text>
        
        <Text className="text-emerald-500 dark:text-emerald-400 text-lg font-bold mt-0.5">
            {amountStr} {settlement.currency}
        </Text>
        
        <Text className="text-slate-400 text-[10px]">
            {new Date(settlement.created_at).toLocaleDateString('vi-VN')}
        </Text>
      </View>

      {/* 3. Actions / Status */}
      <View>
          {isIncoming ? (
              // Actions for Incoming Request
              <View className="flex-row gap-2">
                  <TouchableOpacity 
                    onPress={() => onDeny(settlement.id)}
                    className="w-8 h-8 rounded-full bg-rose-50 dark:bg-rose-900/30 justify-center items-center border border-rose-100 dark:border-rose-800"
                  >
                      <Ionicons name="close" size={18} color="#F43F5E" />
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    onPress={() => onConfirm(settlement.id)}
                    className="w-8 h-8 rounded-full bg-emerald-500 justify-center items-center shadow-sm shadow-emerald-500/50"
                  >
                      <Ionicons name="checkmark" size={18} color="white" />
                  </TouchableOpacity>
              </View>
          ) : (
              // Status for Outgoing Request
              <View className="flex-col items-end">
                  <View className="flex-row items-center bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded-md mb-1">
                      <Ionicons name="time-outline" size={12} color="#F59E0B" />
                      <Text className="text-[10px] font-bold text-orange-500 ml-1">
                          {t.common.waiting}
                      </Text>
                  </View>
                  <Text className="text-[10px] text-slate-400">{t.payment.awaiting_confirm}</Text>
              </View>
          )}
      </View>
    </View>
  );
};
