import React from 'react';
import { DebtDetailTemplate } from '../templates/DebtDetailTemplate';
import { LoadingScreen } from "@/components/atoms/LoadingScreen/LoadingScreen";
import { ActivityIndicator, View } from 'react-native';
import { useDebtDetail } from '@/viewmodels/useDebtDetail';
import { CustomModal } from '@/components/molecules/CustomModal/CustomModal';
import { useLanguageStore } from "@/services/store/language.store";

export const DebtDetailScreen = () => {
  const { 
    debts, 
    totalAmount, 
    loading, 
    handleRemind, 
    requestSettle,
    confirmSettle,
    settleModalVisible,
    setSettleModalVisible
  } = useDebtDetail();
  const t = useLanguageStore((s) => s.t);

  if (loading) {
    return (
      <LoadingScreen />
    );
  }

  return (
    <>
      <DebtDetailTemplate
        debts={debts}
        totalAmount={totalAmount}
        onRemind={handleRemind}
        onSettle={requestSettle}
      />
      <CustomModal
        visible={settleModalVisible}
        title={t.debt_detail?.confirm_payment_title || "Xác nhận thanh toán"}
        message={t.debt_detail?.confirm_payment_msg || "Bạn có chắc chắn muốn xác nhận thanh toán khoản nợ này?"}
        confirmText={t.debt_detail?.confirm || "Xác nhận"}
        cancelText={t.debt_detail?.cancel || "Hủy"}
        onConfirm={confirmSettle}
        onCancel={() => setSettleModalVisible(false)}
        isDestructive={false}
      />
    </>
  );
};