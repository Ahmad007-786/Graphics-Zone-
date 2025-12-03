
import { InvoiceData } from '../types';

const STORAGE_KEY = 'graphics_zone_invoices';

export const invoiceService = {
  getAll: (): InvoiceData[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to load invoices', error);
      return [];
    }
  },

  save: (invoice: InvoiceData): void => {
    const invoices = invoiceService.getAll();
    const existingIndex = invoices.findIndex(inv => inv.id === invoice.id);
    
    if (existingIndex >= 0) {
      invoices[existingIndex] = invoice;
    } else {
      invoices.unshift(invoice); // Add new to top
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
  },

  delete: (id: string): void => {
    const invoices = invoiceService.getAll();
    const filtered = invoices.filter(inv => inv.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  },

  getStats: () => {
    const invoices = invoiceService.getAll();
    const stats = invoices.reduce((acc, inv) => {
      const subtotal = inv.items.reduce((sum, item) => {
        const isSqFt = item.type === 'sqft';
        const amount = isSqFt 
          ? (item.width * item.height * item.rate * item.quantity)
          : (item.rate * item.quantity);
        return sum + amount;
      }, 0);
      
      const total = Math.max(0, subtotal - (inv.discount || 0));
      
      return {
        totalSales: acc.totalSales + total,
        totalCollected: acc.totalCollected + (inv.paidAmount || 0),
        totalDue: acc.totalDue + (total - (inv.paidAmount || 0))
      };
    }, { totalSales: 0, totalCollected: 0, totalDue: 0 });

    return { ...stats, count: invoices.length };
  }
};
