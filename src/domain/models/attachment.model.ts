export interface Attachment {
  id: string;
  group_id: string;
  file_url: string;
  file_type: string;
  file_size: number;
  uploaded_at: string;
  transaction_id?: string | null;
  status: "pending" | "linked";
}
