export const useBalance = () => {
    // Mock user's balance
    const myBalance = {
      amount: 357500,
      currency: 'đ',
      isPositive: true, // true: receivable, false: debt
      debtors: ['Bình', 'Hiếu', 'Hoa'], // People who owe you
    };
  
    // Mock balance history / changes
    const balanceChanges = [
      { id: '1', user: 'Nguyễn Phúc Thịnh', isMe: true, amount: 357500, type: 'receivable' },
      { id: '2', user: 'Khoa', isMe: false, amount: 48000, type: 'receivable' },
      { id: '3', user: 'Bình', isMe: false, amount: -198500, type: 'debt' },
      { id: '4', user: 'Hiếu', isMe: false, amount: -98500, type: 'debt' },
      { id: '5', user: 'Hoa', isMe: false, amount: -108500, type: 'debt' },
    ];
  
    // Mock debts details
    const debtDetails = [
      { id: '1', user: 'Bình', amount: 198500, type: 'debt' },
      { id: '2', user: 'Hiếu', amount: 98500, type: 'debt' },
      { id: '3', user: 'Hoa', amount: 108500, type: 'debt' },
    ];
  
    return {
      myBalance,
      balanceChanges,
      debtDetails,
    };
  };
