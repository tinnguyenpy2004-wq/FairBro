import React from 'react';
import BalanceTemplate from '../templates/BalanceTemplate';
import { useBalance } from '@/viewmodels/useBalance';

export default function BalanceScreen() {
  const props = useBalance();
  return <BalanceTemplate {...props} />;
}
