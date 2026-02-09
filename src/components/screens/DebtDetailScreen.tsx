import React from 'react';
import { DebtDetailTemplate } from '../templates/DebtDetailTemplate';
import { LoadingScreen } from "@/components/atoms/LoadingScreen/LoadingScreen";
import { ActivityIndicator, View } from 'react-native';
import { useDebtDetail } from '@/viewmodels/useDebtDetail';

export const DebtDetailScreen = () => {
  const { debts, totalAmount, loading, handleRemind, handleSettle } = useDebtDetail();

  if (loading) {
    return (
      <LoadingScreen />
    );
  }

  return (
    <DebtDetailTemplate
      debts={debts}
      totalAmount={totalAmount}
      onRemind={handleRemind}
      onSettle={handleSettle}
    />
  );
};