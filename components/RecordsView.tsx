import React, { useState, useEffect } from 'react';
import { InvoiceData } from '../types';
import { invoiceService } from '../services/invoiceService';
import { Edit, Trash2, Printer, Search, TrendingUp, CheckCircle, AlertCircle, Plus } from 'lucide-react';

interface RecordsViewProps {
  onEdit: (invoice: InvoiceData) => void;
  onNew: () => void;
}

export const RecordsView: React.FC<RecordsViewProps> = ({ onEdit, onNew }) => {
  const [invoices, setInvoices] = useState<InvoiceData[]>([]);
  const [stats, setStats] = useState({ totalSales: 0, totalCollected: 0, totalDue: 0, count: 0 });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setInvoices(invoiceService.getAll());
    setStats(invoiceService.getStats());
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this invoice?')) {
      invoiceService.delete(id);
      loadData();
    }
  };

  const filteredInvoices = invoices.filter(inv => 
    inv.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800 border-green-200';
      case 'partial': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-red-100 text-red-800 border-red-200';
    }
  };

  const calculateTotal = (invoice: InvoiceData) => {
    const subtotal = invoice.items.reduce((sum, item) => {
       const isSqFt = item.type === 'sqft';
       const amount = isSqFt 
         ? (item.width * item.height * item.rate * item.quantity)
         : (item.rate * item.quantity);
       return sum + amount;
    }, 0);
    return Math.max(0, subtotal - (invoice.discount || 0));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center gap-4">
          <div className="p-3 bg-blue-50 rounded-full text-blue-600">
            <TrendingUp className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 uppercase">Total Sales</p>
            <p className="text-2xl font-bold text-slate-800">Rs {stats.totalSales.toLocaleString()}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center gap-4">
          <div className="p-3 bg-green-50 rounded-full text-green-600">
            <CheckCircle className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 uppercase">Total Collected</p>
            <p className="text-2xl font-bold text-slate-800">Rs {stats.totalCollected.toLocaleString()}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center gap-4">
          <div className="p-3 bg-red-50 rounded-full text-red-600">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 uppercase">Pending Dues</p>
            <p className="text-2xl font-bold text-slate-800">Rs {stats.totalDue.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by name or invoice #"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <button
          onClick={onNew}
          className="flex items-center gap-2 bg-brand-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-brand-700 transition-colors shadow-sm w-full md:w-auto justify-center"
        >
          <Plus className="w-5 h-5" />
          New Invoice
        </button>
      </div>

      {/* Invoices List */}
      <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px]">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Invoice #</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Total</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Paid</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Balance</th>
                <th className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-500">
                    No records found. Create your first invoice!
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => {
                  const total = calculateTotal(inv);
                  const paid = inv.paidAmount || 0;
                  const balance = Math.max(0, total - paid);

                  return (
                    <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{inv.date}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-slate-600">#{inv.invoiceNumber}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{inv.customerName || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-slate-900">Rs {total.toLocaleString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-green-600">Rs {paid.toLocaleString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-bold text-red-600">Rs {balance.toLocaleString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(inv.status)}`}>
                          {inv.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => onEdit(inv)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                            title="Edit / Update Payment"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(inv.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                            title="Delete Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};