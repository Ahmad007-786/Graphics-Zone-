import React, { useEffect, useState, useRef } from 'react';
import { InvoiceData } from '../types';
import { X, Printer, Image as ImageIcon, Copy, Check, FileText } from 'lucide-react';
import { analyzeInvoice } from '../services/geminiService';

interface PrintViewProps {
  data: InvoiceData;
  onClose: () => void;
}

export const PrintView: React.FC<PrintViewProps> = ({ data, onClose }) => {
  const [aiNote, setAiNote] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const invoiceRef = useRef<HTMLDivElement>(null);

  const calculateSubtotal = () => {
    return data.items.reduce((sum, item) => {
      const isSqFt = item.type === 'sqft';
      const amount = isSqFt 
        ? (item.width * item.height * item.rate * item.quantity)
        : (item.rate * item.quantity);
      return sum + amount;
    }, 0);
  };

  const calculateTotal = () => {
    return Math.max(0, calculateSubtotal() - (data.discount || 0));
  };

  const calculateDue = () => {
    return Math.max(0, calculateTotal() - (data.paidAmount || 0));
  };

  useEffect(() => {
    const fetchNote = async () => {
      const note = await analyzeInvoice(data.items);
      setAiNote(note);
    };
    fetchNote();
  }, [data.items]);

  const handlePrint = () => {
    window.print();
  };

  const generateCanvas = async () => {
    if (!invoiceRef.current) return null;
    const html2canvas = (window as any).html2canvas;
    if (!html2canvas) {
      alert("Image generation library not loaded. Please refresh.");
      return null;
    }
    
    await new Promise(resolve => setTimeout(resolve, 100));

    return await html2canvas(invoiceRef.current, {
      scale: 2.5,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
    });
  };

  const handleDownloadJPG = async () => {
    setIsGenerating(true);
    try {
      const canvas = await generateCanvas();
      if (canvas) {
        const link = document.createElement('a');
        link.download = `Invoice-${data.invoiceNumber || 'GraphicsZone'}.jpg`;
        link.href = canvas.toDataURL('image/jpeg', 0.95);
        link.click();
      }
    } catch (error) {
      console.error("JPG Generation failed", error);
      alert("Failed to generate image.");
    }
    setIsGenerating(false);
  };

  const handleDownloadPDF = async () => {
    setIsGenerating(true);
    try {
      const canvas = await generateCanvas();
      if (canvas) {
        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        const { jsPDF } = (window as any).jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        
        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`Invoice-${data.invoiceNumber || 'GraphicsZone'}.pdf`);
      }
    } catch (error) {
      console.error("PDF Generation failed", error);
      alert("Failed to generate PDF.");
    }
    setIsGenerating(false);
  };

  const handleCopyToClipboard = async () => {
    setIsGenerating(true);
    try {
      const canvas = await generateCanvas();
      if (canvas) {
        canvas.toBlob(async (blob: Blob | null) => {
          if (!blob) return;
          try {
            await navigator.clipboard.write([
              new ClipboardItem({ 'image/png': blob })
            ]);
            setCopySuccess(true);
            setTimeout(() => setCopySuccess(false), 2000);
          } catch (err) {
            console.error('Failed to copy to clipboard', err);
            alert("Clipboard access denied. Please allow permission.");
          }
        }, 'image/png');
      }
    } catch (error) {
      console.error("Clipboard capture failed", error);
    }
    setIsGenerating(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 print:p-0 print:bg-white print:block print:inset-auto print:static">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto print:shadow-none print:w-full print:max-w-none print:h-auto print:overflow-visible relative">
        
        {/* Actions - Hidden when printing */}
        <div className="sticky top-0 z-10 p-3 bg-gray-50 border-b border-gray-200 print:hidden flex flex-wrap gap-2 justify-between items-center">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider mr-2 hidden sm:block">Preview Mode</h2>
          </div>
          
          <div className="flex flex-wrap gap-2 items-center justify-end">
            {isGenerating ? (
              <span className="text-sm text-brand-600 animate-pulse font-medium px-3">Generating HD...</span>
            ) : (
              <>
                <button 
                  onClick={handleCopyToClipboard}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-colors border ${copySuccess ? 'bg-green-50 text-green-700 border-green-200' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}
                  title="Copy Screenshot to Clipboard for WhatsApp"
                >
                  {copySuccess ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copySuccess ? 'Copied!' : 'Copy'}
                </button>
                <div className="h-6 w-px bg-gray-300 mx-1 hidden sm:block"></div>
                <button 
                  onClick={handleDownloadJPG}
                  className="flex items-center gap-1.5 bg-white text-gray-700 border border-gray-300 px-3 py-1.5 rounded text-sm font-medium hover:bg-gray-50 transition-colors"
                  title="Download High Quality JPEG"
                >
                  <ImageIcon className="w-4 h-4 text-brand-600" /> JPG
                </button>
                <button 
                  onClick={handleDownloadPDF}
                  className="flex items-center gap-1.5 bg-white text-gray-700 border border-gray-300 px-3 py-1.5 rounded text-sm font-medium hover:bg-gray-50 transition-colors"
                  title="Download PDF Document"
                >
                  <FileText className="w-4 h-4 text-red-500" /> PDF
                </button>
                <button 
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 bg-brand-600 text-white border border-brand-600 px-3 py-1.5 rounded text-sm font-medium hover:bg-brand-700 transition-colors"
                >
                  <Printer className="w-4 h-4" /> Print
                </button>
              </>
            )}
            <button 
              onClick={onClose}
              className="ml-2 p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
              title="Close Preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Invoice Content Capture Target */}
        <div ref={invoiceRef} className="bg-white p-8 md:p-12 print:p-0 min-h-[600px]">
          {/* Header */}
          <div className="flex justify-between items-start mb-12 border-b-4 border-brand-600 pb-8">
            <div>
              <h1 className="text-4xl font-extrabold text-brand-900 tracking-tight mb-0">GRAPHICS ZONE</h1>
              <p className="text-xl text-brand-700 font-medium italic mb-2">
                by Umar <span className="text-base not-italic text-brand-600 font-normal ml-1">(EasyPaisa 03402268009)</span>
              </p>
              <p className="text-sm text-gray-500 font-medium tracking-wide uppercase">Premium Printing Solutions</p>
            </div>
            <div className="text-right">
              <h2 className="text-2xl font-bold text-gray-800">INVOICE</h2>
              <p className="text-brand-600 font-mono mt-1">#{data.invoiceNumber || '0000'}</p>
              {data.status === 'paid' && (
                 <div className="mt-2 text-green-600 font-bold border-2 border-green-600 rounded px-2 py-1 inline-block transform -rotate-6 text-sm">
                   PAID IN FULL
                 </div>
              )}
            </div>
          </div>

          {/* Customer Info */}
          <div className="flex justify-between items-end mb-12">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Bill To</p>
              <h3 className="text-xl font-bold text-gray-900">{data.customerName || 'Walk-in Customer'}</h3>
              <p className="text-gray-500 text-sm">Valued Client</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Date</p>
              <p className="text-gray-700 font-medium">{data.date}</p>
            </div>
          </div>

          {/* Table */}
          <div className="mb-8">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-100">
                  <th className="text-left py-3 text-sm font-bold text-gray-600 uppercase">Description</th>
                  <th className="text-center py-3 text-sm font-bold text-gray-600 uppercase">Dims (ft)</th>
                  <th className="text-center py-3 text-sm font-bold text-gray-600 uppercase">Area (sq.ft)</th>
                  <th className="text-center py-3 text-sm font-bold text-gray-600 uppercase">Qty</th>
                  <th className="text-right py-3 text-sm font-bold text-gray-600 uppercase">Rate</th>
                  <th className="text-right py-3 text-sm font-bold text-gray-600 uppercase">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data.items.map((item, index) => {
                   const isSqFt = item.type === 'sqft';
                   const area = isSqFt ? item.width * item.height : 0;
                   const amount = isSqFt 
                     ? (area * item.rate * item.quantity)
                     : (item.rate * item.quantity);

                   return (
                    <tr key={index}>
                      <td className="py-4 text-gray-800 font-medium">{item.description}</td>
                      <td className="py-4 text-center text-gray-600">
                        {isSqFt ? `${item.width} x ${item.height}` : '-'}
                      </td>
                      <td className="py-4 text-center text-gray-600">
                        {isSqFt ? area.toFixed(2) : '-'}
                      </td>
                      <td className="py-4 text-center text-gray-600">{item.quantity}</td>
                      <td className="py-4 text-right text-gray-600">Rs {item.rate.toFixed(2)}</td>
                      <td className="py-4 text-right font-bold text-gray-900">Rs {amount.toFixed(2)}</td>
                    </tr>
                   );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end mb-16">
            <div className="w-64 space-y-3">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span>Rs {calculateSubtotal().toFixed(2)}</span>
              </div>
              {data.discount && data.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>- Rs {data.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
                <span className="text-xl font-bold text-brand-900">Total</span>
                <span className="text-xl font-bold text-brand-900">Rs {calculateTotal().toFixed(2)}</span>
              </div>
              
              {/* Payment Details */}
              <div className="border-t border-gray-100 pt-3 space-y-2">
                <div className="flex justify-between text-gray-700 font-medium">
                  <span>Paid Amount</span>
                  <span>Rs {(data.paidAmount || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-red-600 font-bold text-lg bg-red-50 p-2 rounded">
                  <span>Balance Due</span>
                  <span>Rs {calculateDue().toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center text-gray-400 text-sm border-t border-gray-100 pt-8">
            <p className="mb-2 italic">"{aiNote || 'Thank you for your business!'}"</p>
            <p>Thank you for your business. Please make checks payable to Graphics Zone.</p>
          </div>
        </div>
      </div>
    </div>
  );
};