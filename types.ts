
export type CalculationType = 'sqft' | 'unit';

export type InvoiceStatus = 'paid' | 'partial' | 'unpaid';

export interface InvoiceItem {
  id: string;
  type: CalculationType;
  description: string;
  width: number;
  height: number;
  quantity: number;
  rate: number;
}

export interface InvoiceData {
  id: string;
  invoiceNumber: string;
  customerName: string;
  date: string;
  items: InvoiceItem[];
  notes: string;
  discount: number;
  paidAmount: number;
  status: InvoiceStatus;
}

export const DEFAULT_INVOICE_ITEM: InvoiceItem = {
  id: '',
  type: 'sqft',
  description: 'Panaflex Print',
  width: 2,
  height: 3,
  quantity: 1,
  rate: 50,
};
