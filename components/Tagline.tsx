import React, { useState, useEffect } from 'react';
import { generateTagline } from '../services/geminiService';
import { Sparkles, RefreshCw } from 'lucide-react';

export const Tagline: React.FC = () => {
  const [tagline, setTagline] = useState<string>("Loading creative motto...");
  const [loading, setLoading] = useState(false);

  const fetchTagline = async () => {
    setLoading(true);
    const result = await generateTagline();
    setTagline(result);
    setLoading(false);
  };

  useEffect(() => {
    fetchTagline();
  }, []);

  return (
    <div className="flex items-center gap-3 text-brand-100 bg-brand-900/30 px-4 py-2 rounded-full backdrop-blur-sm border border-brand-500/20 shadow-inner">
      <Sparkles className="w-4 h-4 text-yellow-400" />
      <span className="text-sm font-medium italic tracking-wide">
        {tagline}
      </span>
      <button 
        onClick={fetchTagline} 
        disabled={loading}
        className="ml-2 hover:bg-white/10 p-1 rounded-full transition-colors disabled:opacity-50"
        title="Generate new tagline"
      >
        <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
      </button>
    </div>
  );
};