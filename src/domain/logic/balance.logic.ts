import { DebtItem } from "@/services/api/group.api";
import { GroupMember } from "@/domain/models/Group";

export interface MemberBalance {
  user: { id: string; name: string; avatar_url?: string | null };
  amount: number; // >0: Receive, <0: Owe
  currency: string;
}

/**
 * Calculates the net balance (Receive - Owe) for ALL members in the group based on the debts list.
 */
export const calculateGroupBalances = (
  members: GroupMember[],
  debts: DebtItem[]
): MemberBalance[] => {
  const balanceMap = new Map<string, number>();

  // Initialize all members with 0
  members.forEach(m => balanceMap.set(m.user.id, 0));

  debts.forEach((debt) => {
    const amountVal = parseFloat(debt.amount);

    const fromId = debt.from_user_id;
    const toId = debt.to_user_id;

    // from_user owes to_user.
    // So from_user balance decreases (-), to_user balance increases (+)
    const currentFrom = balanceMap.get(fromId) || 0;
    const currentTo = balanceMap.get(toId) || 0;
    
    balanceMap.set(fromId, currentFrom - amountVal);
    balanceMap.set(toId, currentTo + amountVal);
  });

  return members.map(m => ({
    user: m.user,
    amount: balanceMap.get(m.user.id) || 0,
    currency: debts[0]?.currency || 'VND' 
  })).sort((a, b) => b.amount - a.amount);
};
