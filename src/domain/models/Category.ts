export interface Category {
  id: string;
  name: string;
  scope: 'TRANS' | 'GROUP';
  icon: string;
  is_custom: boolean;
}