import { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getGlobalBalanceSummary, BalanceSummaryItem } from '@/services/api/user.api';
import { getGroupsApi, getMyGroupBalanceApi, Group } from '@/services/api/group.api';

export interface GroupBalanceItem {
    groupId: string;
    groupName: string;
    amount: number;
    currency: string;
}

export const useBalance = () => {
    const [balanceData, setBalanceData] = useState<BalanceSummaryItem | null>(null);
    const [groupBalances, setGroupBalances] = useState<GroupBalanceItem[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchBalance = async () => {
        try {
            setLoading(true);

            // 2. Fetch Global Summary
            const globalRes = await getGlobalBalanceSummary();
            if (globalRes.balances.length > 0) {
                // Prioritize VND, else pick the first one
                const vndBalance = globalRes.balances.find(b => b.currency === 'VND');
                setBalanceData(vndBalance || globalRes.balances[0]);
            }

            // 2. Fetch Groups and their individual balances
            const groupsRes = await getGroupsApi(1, 100);
            const groups = Array.isArray(groupsRes) ? groupsRes : (groupsRes.items || []);
            
            const balances = await Promise.all(groups.map(async (group: Group) => {
                try {
                    const bal = await getMyGroupBalanceApi(group.id);
                    return {
                        groupId: group.id,
                        groupName: group.name,
                        amount: parseFloat(bal.net_balance),
                        currency: bal.currency
                    };
                } catch (e) {
                    console.warn(`Failed to fetch balance for group ${group.id}`, e);
                    // Return a safe default or filter it out later
                    return {
                        groupId: group.id,
                        groupName: group.name,
                        amount: 0,
                        currency: 'VND'
                    };
                }
            }));

            // Filter out 0 balances if desired, OR keep them all. 
            // User request implies showing all or active ones. We'll show all for now.
            setGroupBalances(balances);

        } catch (error) {
            console.error('Failed to fetch global balance data', error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchBalance();
        }, [])
    );

    const amount = balanceData ? parseFloat(balanceData.net_balance) : 0;
    
    // Map API data to UI structure
    const myBalance = {
      amount: amount,
      currency: balanceData?.currency || 'VND',
      isPositive: amount >= 0,
      debtors: [], 
    };
  
    // API doesn't provide debt details yet
    const debtDetails: any[] = []; 
  
    return {
      myBalance,
      groupBalances, // Replaces balanceChanges
      debtDetails,
      loading
    };
  };
