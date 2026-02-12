export interface TransactionPayload {
  title: string;
  amount: number;
  currency: string;
  payer_id: string;
  category_id?: string;
  transaction_date: string;
  split_type: 'equal' | 'custom' | 'parts';
  splits: { user_id: string; share_amount: number }[];
  attachments?: TransactionAttachment[];
}
export interface Transaction {
  id: string;
  title: string;
  amount: number;
  currency: string;
  transaction_date: string;
  payer_id?: string;
  payer_name: string;
  category_name: string;
  category_icon: string;
  type: 'expense' | 'settlement';
  your_share?: number;
  is_payer?: boolean;
}
export interface ApiTransaction {
  id: string;
  title: string;
  amount: string; 
  currency: string;
  transaction_date: string;
  payer_id: string; // Added to support calculation
  payer_name: string;
  category_name: string;
  category_icon: string;
  type: "expense" | "settlement";
  your_share?: string;
}

export type TransactionResponse = {
  id: string;
  title: string;
  amount: string; // backend trả decimal string
  type: "expense" | "settlement";
  payer_id: string;
  created_at: string;
};



export interface TransactionPagination {
  current_page: number;
  total_pages: number;
  total_items: number;
}

export interface GetTransactionsResponse {
  transactions: ApiTransaction[];
  items?: ApiTransaction[]; // Backend often returns items for pagination
  pagination: {
    current_page: number;
    total_pages: number;
    total_items: number;
  };
}

export type TransactionSplit = {
  user_id: string;
  share_amount: number;
};

export type TransactionAttachment = {
  file_url: string;
  file_type: string;
  file_size: number;
};

