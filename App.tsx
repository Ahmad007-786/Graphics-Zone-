import React, { useState, useEffect } from 'react';
import { Plus, Printer, Save, FileText, Settings, LayoutGrid, ArrowLeft } from 'lucide-react';
import { Tagline } from './components/Tagline';
import { InvoiceRow } from './components/InvoiceRow';
import { PrintView } from './components/PrintView';
import { RecordsView } from './components/RecordsView';
import { InvoiceData, InvoiceItem, DEFAULT_INVOICE_ITEM, InvoiceStatus } from './types';
import { invoiceService } from './services/invoiceService';
import { v4 as uuidv4 } from 'uuid';

function App() {
  const [currentView, setCurrentView] = useState<'editor' | 'records'>('records');
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  
  const [invoiceData, setInvoiceData] = useState<InvoiceData>({
    id: uuidv4(),
    invoiceNumber: `INV-${Math.floor(Math.random() * 10000)}`,
    customerName: '',
    date: new Date().toISOString().split('T')[0],
    items: [{ ...DEFAULT_INVOICE_ITEM, id: uuidv4() }],
    notes: '',
    discount: 0,
    paidAmount: 0,
    status: 'unpaid'
  });

  // Load records initially if no invoice is in progress, or just default to records view
  useEffect(() => {
    // If we wanted to load something on startup we could do it here
  }, []);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleNewInvoice = () => {
    setInvoiceData({
      id: uuidv4(),
      invoiceNumber: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: '',
      date: new Date().toISOString().split('T')[0],
      items: [{ ...DEFAULT_INVOICE_ITEM, id: uuidv4() }],
      notes: '',
      discount: 0,
      paidAmount: 0,
      status: 'unpaid'
    });
    setCurrentView('editor');
  };

  const handleEditInvoice = (invoice: InvoiceData) => {
    setInvoiceData(invoice);
    setCurrentView('editor');
  };

  const handleSave = () => {
    const total = getTotal();
    const paid = invoiceData.paidAmount || 0;
    
    let status: InvoiceStatus = 'unpaid';
    if (paid >= total && total > 0) status = 'paid';
    else if (paid > 0) status = 'partial';
    
    const invoiceToSave = {
      ...invoiceData,
      status
    };

    invoiceService.save(invoiceToSave);
    setInvoiceData(invoiceToSave); // Update local state with computed status
    showNotification("Invoice saved successfully!");
  };

  const addItem = () => {
    setInvoiceData(prev => ({
      ...prev,
      items: [...prev.items, { ...DEFAULT_INVOICE_ITEM, id: uuidv4() }]
    }));
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setInvoiceData(prev => ({
      ...prev,
      items: prev.items.map(item => 
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const removeItem = (id: string) => {
    if (invoiceData.items.length === 1) return;
    setInvoiceData(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== id)
    }));
  };

  const getSubtotal = () => {
    return invoiceData.items.reduce((sum, item) => {
      const isSqFt = item.type === 'sqft';
      const amount = isSqFt 
        ? (item.width * item.height * item.rate * item.quantity)
        : (item.rate * item.quantity);
      return sum + amount;
    }, 0);
  };

  const getTotal = () => {
    const subtotal = getSubtotal();
    const discount = invoiceData.discount || 0;
    return Math.max(0, subtotal - discount);
  };

  const getBalanceDue = () => {
    return Math.max(0, getTotal() - (invoiceData.paidAmount || 0));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 text-slate-800 font-sans pb-20">
      
      {/* Navbar / Header */}
      <header className="bg-brand-900 text-white shadow-lg sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex flex-col cursor-pointer" onClick={() => setCurrentView('records')}>
            <div className="flex items-baseline gap-2">
              <LayoutGrid className="w-6 h-6 text-brand-500" />
              <h1 className="text-2xl font-extrabold tracking-tight">GRAPHICS ZONE</h1>
              <span className="text-lg font-medium text-brand-200">
                by Umar <span className="text-sm opacity-75 ml-1">(EasyPaisa 03402268009)</span>
              </span>
            </div>
            <div className="mt-1 hidden sm:block">
              <Tagline />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             {currentView === 'editor' && (
                <>
                  <div className="hidden md:flex flex-col items-end mr-4">
                      <span className="text-xs text-brand-200 uppercase tracking-widest">Total Amount</span>
                      <span className="text-2xl font-bold text-white">Rs {getTotal().toFixed(2)}</span>
                  </div>
                  <button 
                      onClick={handleSave}
                      className="bg-brand-700 text-white px-4 py-2 rounded-lg font-semibold shadow hover:bg-brand-600 transition-colors flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      <span className="hidden sm:inline">Save Record</span>
                  </button>
                  <button 
                      onClick={() => {
                        handleSave();
                        setShowPrintPreview(true);
                      }}
                      className="bg-white text-brand-900 px-4 py-2 rounded-lg font-semibold shadow hover:bg-brand-50 transition-colors flex items-center gap-2"
                    >
                      <Printer className="w-4 h-4" />
                      <span className="hidden sm:inline">Preview</span>
                  </button>
                </>
             )}
             {currentView === 'records' && (
               <button 
                onClick={handleNewInvoice}
                className="bg-brand-500 text-white px-4 py-2 rounded-lg font-semibold shadow hover:bg-brand-400 transition-colors flex items-center gap-2"
               >
                 <Plus className="w-5 h-5" />
                 New Invoice
               </button>
             )}
          </div>
        </div>
      </header>

      {/* Notification Toast */}
      {notification && (
        <div className="fixed top-24 right-4 z-50 bg-green-600 text-white px-6 py-3 rounded-lg shadow-xl animate-bounce">
          {notification}
        </div>
      )}

      {/* Main Content */}
      <main>
        {currentView === 'records' ? (
          <RecordsView onEdit={handleEditInvoice} onNew={handleNewInvoice} />
        ) : (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <button 
              onClick={() => setCurrentView('records')}
              className="mb-4 flex items-center gap-2 text-slate-500 hover:text-brand-600 transition-colors font-medium"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Records
            </button>

            {/* Top Controls: Customer Info */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Customer Name</label>
                <input 
                  type="text" 
                  value={invoiceData.customerName}
                  onChange={(e) => setInvoiceData({...invoiceData, customerName: e.target.value})}
                  placeholder="Enter Client Name"
                  className="w-full text-lg font-medium border-b-2 border-slate-200 focus:border-brand-500 focus:outline-none py-1 bg-transparent transition-colors placeholder-slate-300"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Invoice Number</label>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 font-mono">#</span>
                  <input 
                    type="text" 
                    value={invoiceData.invoiceNumber}
                    onChange={(e) => setInvoiceData({...invoiceData, invoiceNumber: e.target.value})}
                    className="w-full text-lg font-medium border-b-2 border-slate-200 focus:border-brand-500 focus:outline-none py-1 bg-transparent font-mono"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Date</label>
                <input 
                  type="date" 
                  value={invoiceData.date}
                  onChange={(e) => setInvoiceData({...invoiceData, date: e.target.value})}
                  className="w-full text-lg font-medium border-b-2 border-slate-200 focus:border-brand-500 focus:outline-none py-1 bg-transparent"
                />
              </div>
            </div>

            {/* The Grid / Table */}
            <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px]">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-12">#</th>
                      <th className="px-3 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-1/4">Description</th>
                      <th className="px-3 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Width</th>
                      <th className="px-3 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Height</th>
                      <th className="px-3 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-100">Sq. Ft</th>
                      <th className="px-3 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Qty</th>
                      <th className="px-3 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Rate</th>
                      <th className="px-3 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider w-32">Amount</th>
                      <th className="px-3 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider w-12"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {invoiceData.items.map((item, index) => (
                      <InvoiceRow 
                        key={item.id} 
                        item={item} 
                        index={index} 
                        onChange={updateItem} 
                        onRemove={removeItem} 
                      />
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Table Footer Actions */}
              <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-between items-center">
                <button 
                  onClick={addItem}
                  className="flex items-center gap-2 text-brand-600 font-bold hover:bg-brand-50 px-4 py-2 rounded transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  Add New Row
                </button>
                <div className="text-right text-sm text-slate-500">
                  {invoiceData.items.length} items entered
                </div>
              </div>
            </div>

            {/* Summary Card */}
            <div className="mt-8 flex justify-end">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 w-full md:w-96 space-y-4">
                <div className="flex justify-between items-center text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-mono">Rs {getSubtotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-slate-600">
                  <span className="font-medium text-slate-500">Discount (Rs)</span>
                  <input
                      type="number"
                      min="0"
                      value={invoiceData.discount || ''}
                      onChange={(e) => setInvoiceData({...invoiceData, discount: parseFloat(e.target.value) || 0})}
                      placeholder="0"
                      className="w-28 text-right border border-slate-200 rounded p-1 focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-lg font-bold text-slate-800">Total Bill</span>
                  <span className="text-xl font-bold text-slate-800">Rs {getTotal().toFixed(2)}</span>
                </div>
                
                {/* Payment Tracking Inputs */}
                <div className="bg-slate-50 p-4 rounded-lg space-y-3 border border-slate-100">
                    <div className="flex justify-between items-center text-slate-700">
                      <span className="font-bold">Received (Rs)</span>
                      <input
                          type="number"
                          min="0"
                          value={invoiceData.paidAmount || ''}
                          onChange={(e) => setInvoiceData({...invoiceData, paidAmount: parseFloat(e.target.value) || 0})}
                          placeholder="0"
                          className="w-28 text-right border border-slate-200 rounded p-1 focus:border-brand-500 focus:outline-none font-bold text-green-700"
                      />
                    </div>
                    <div className="flex justify-between items-center text-slate-700">
                      <span className="font-bold text-red-500">Balance Due</span>
                      <span className="text-xl font-bold text-red-600">Rs {getBalanceDue().toFixed(2)}</span>
                    </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Floating Action for Mobile */}
      <div className="fixed bottom-6 right-6 md:hidden">
        {currentView === 'editor' ? (
          <button 
            onClick={() => setShowPrintPreview(true)}
            className="bg-brand-600 text-white p-4 rounded-full shadow-xl hover:bg-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-500/30"
          >
            <Printer className="w-6 h-6" />
          </button>
        ) : (
          <button 
            onClick={handleNewInvoice}
            className="bg-brand-600 text-white p-4 rounded-full shadow-xl hover:bg-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-500/30"
          >
            <Plus className="w-6 h-6" />
          </button>
        )}
      </div>

      {showPrintPreview && (
        <PrintView 
          data={invoiceData} 
          onClose={() => setShowPrintPreview(false)} 
        />
      )}
    </div>
  );
}

export default App;