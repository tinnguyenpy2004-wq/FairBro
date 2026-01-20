import { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { getMyGroupBalanceApi, getGroupDebtsApi, GroupBalanceSummary } from "@/services/api/group.api";
import { calculateGroupBalances, MemberBalance } from "@/domain/logic/balance.logic";
import { useAuthStore } from "@/services/store/auth.store";
import { GroupMember } from "@/domain/models/Group";

export interface EnrichedBalanceSummary {
  total_balance: number;
  currency: string;
}

export function useGroupBalance(groupId: string, members: GroupMember[]) {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<EnrichedBalanceSummary | null>(null);
  const [memberBalances, setMemberBalances] = useState<MemberBalance[]>([]);
  const user = useAuthStore(state => state.user);

  const fetchBalance = async () => {
    if (!groupId) return;
    try {
      setLoading(true);
      // Fetch summary (Total Balance) and Details (All Debts)
      const [summaryRes, debtsRes] = await Promise.all([
        getMyGroupBalanceApi(groupId),
        getGroupDebtsApi(groupId)
      ]);

      // Map 'net_balance' string to number
      const totalBalance = parseFloat(summaryRes.net_balance);
      
      setSummary({
        total_balance: totalBalance,
        currency: summaryRes.currency
      });
      
      // Calculate group-wide net balances
      const balances = calculateGroupBalances(members, debtsRes.debts);
      setMemberBalances(balances);

    } catch (err) {
      console.log("Error fetching balance:", err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchBalance();
    }, [groupId, members]) // re-run if members change
  );

  return { loading, summary, memberBalances, refresh: fetchBalance };
}
