import React from 'react';
import { InvoiceItem } from '../types';
import { Trash2, Ruler, Box } from 'lucide-react';

interface InvoiceRowProps {
  item: InvoiceItem;
  index: number;
  onChange: (id: string, field: keyof InvoiceItem, value: any) => void;
  onRemove: (id: string) => void;
}

export const InvoiceRow: React.FC<InvoiceRowProps> = ({ item, index, onChange, onRemove }) => {
  const isSqFt = item.type === 'sqft';
  
  // Calculate Amount based on type
  const area = isSqFt ? item.width * item.height : 0;
  const amount = isSqFt 
    ? area * item.rate * item.quantity 
    : item.rate * item.quantity;

  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors group">
      <td className="p-3 text-center text-gray-500 align-top pt-5">{index + 1}</td>
      <td className="p-3 align-top">
        <div className="flex flex-col gap-2">
          <select
            value={item.type}
            onChange={(e) => onChange(item.id, 'type', e.target.value)}
            className="text-xs bg-gray-100 border-none rounded px-2 py-1 text-gray-600 focus:ring-1 focus:ring-brand-500 w-fit cursor-pointer"
          >
            <option value="sqft">📏 Panaflex (Sq.Ft)</option>
            <option value="unit">📦 Standard (Unit)</option>
          </select>
          <input
            type="text"
            value={item.description}
            onChange={(e) => onChange(item.id, 'description', e.target.value)}
            className="w-full bg-transparent border-none focus:ring-0 text-gray-800 font-medium placeholder-gray-400 p-0"
            placeholder={isSqFt ? "e.g. Backlit Board" : "e.g. Wedding Cards"}
          />
        </div>
      </td>
      <td className="p-3 align-top pt-5">
        <div className={`flex items-center gap-2 ${!isSqFt ? 'opacity-30 grayscale' : ''}`}>
          <input
            type="number"
            min="0"
            value={item.width}
            disabled={!isSqFt}
            onChange={(e) => onChange(item.id, 'width', parseFloat(e.target.value) || 0)}
            className="w-16 p-1 border border-gray-200 rounded text-center focus:border-brand-500 focus:ring-brand-500 disabled:bg-gray-50"
          />
          <span className="text-gray-400 text-xs">ft</span>
        </div>
      </td>
      <td className="p-3 align-top pt-5">
        <div className={`flex items-center gap-2 ${!isSqFt ? 'opacity-30 grayscale' : ''}`}>
          <input
            type="number"
            min="0"
            value={item.height}
            disabled={!isSqFt}
            onChange={(e) => onChange(item.id, 'height', parseFloat(e.target.value) || 0)}
            className="w-16 p-1 border border-gray-200 rounded text-center focus:border-brand-500 focus:ring-brand-500 disabled:bg-gray-50"
          />
          <span className="text-gray-400 text-xs">ft</span>
        </div>
      </td>
      <td className="p-3 text-center font-mono text-gray-600 bg-gray-50/50 rounded align-top pt-6">
        {isSqFt ? area.toFixed(2) : '-'}
      </td>
      <td className="p-3 align-top pt-5">
         <div className="flex items-center justify-center">
          <input
            type="number"
            min="1"
            value={item.quantity}
            onChange={(e) => onChange(item.id, 'quantity', parseFloat(e.target.value) || 0)}
            className="w-16 p-1 border border-gray-200 rounded text-center focus:border-brand-500 focus:ring-brand-500"
          />
        </div>
      </td>
      <td className="p-3 align-top pt-5">
        <div className="flex items-center gap-1 justify-end">
          <span className="text-gray-400 text-xs text-right w-full absolute -top-4 right-0">
             {isSqFt ? '/sq.ft' : '/unit'}
          </span>
          <span className="text-gray-400 text-sm">Rs</span>
          <input
            type="number"
            min="0"
            value={item.rate}
            onChange={(e) => onChange(item.id, 'rate', parseFloat(e.target.value) || 0)}
            className="w-20 p-1 border border-gray-200 rounded text-right focus:border-brand-500 focus:ring-brand-500"
          />
        </div>
      </td>
      <td className="p-3 text-right font-bold text-brand-700 align-top pt-6">
        Rs {amount.toFixed(2)}
      </td>
      <td className="p-3 text-center opacity-0 group-hover:opacity-100 transition-opacity align-top pt-6">
        <button
          onClick={() => onRemove(item.id)}
          className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50"
          title="Remove Item"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </td>
    </tr>
  );
};