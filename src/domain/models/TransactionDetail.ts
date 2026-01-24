import { TransactionAttachment } from "./Expense";

export interface TransactionSplitDetail {
  user_id: string;
  share_amount: number;
  // Optional expanded fields if API provides names directly in split
  name?: string; 
  avatar_url?: string;
}

export interface TransactionDetail {
  id: string;
  title: string;
  amount: string;
  currency: string;
  date: string; // or transaction_date
  transaction_date?: string;
  category_id: string;
  category_name: string;
  category_icon: string;
  payer: {
    id: string;
    name: string;
    full_name?: string;
    avatar_url?: string;
  };
  splits: TransactionSplitDetail[];
  attachments: TransactionAttachment[];
  created_at: string;
}
