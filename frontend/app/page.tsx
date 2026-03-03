"use client";

import { useState } from "react";
import { PricingRequest, PricingResponse } from "./types";
import PricingCards from "../components/PricingCards";
import ScoreMeters from "../components/ScoreMeters";
import { Sparkles, RefreshCw, DollarSign, Layout, Target, Globe, ListChecks, AlertCircle, Loader2 } from "lucide-react";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PricingResponse | null>(null);
  const [formData, setFormData] = useState({
    product_type: "",
    target_market: "SMBs",
    country: "Global",
    features: "",
  });

  const handleSubmit = async (action: "generate" | "regenerate" | "cheaper") => {
    setLoading(true);
    setError(null);
    
    // Smooth scroll to loading section
    setTimeout(() => {
      document.getElementById('loading-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/pricing`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          features: formData.features.split("\n").filter((f) => f.trim() !== ""),
          action,
        } as PricingRequest),
      });

      if (!response.ok) {
        throw new Error("Failed to generate pricing. Please check if the backend is running and your API key is valid.");
      }

      const data = await response.json();
      setResult(data);
      
      // Smooth scroll to results
      setTimeout(() => {
        document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 500);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-gray-900 pb-20 relative overflow-hidden font-sans">
      {/* Background with Image and Navy Overlay */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
        <img 
          src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=2426" 
          alt="Business Analytics Background" 
          className="w-full h-full object-cover"
        />
      </div>
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-navy/10 to-transparent pointer-events-none"></div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 pt-16">
        <header className="text-center mb-16">
          <h1 className="text-6xl font-black text-navy tracking-tight mb-4 drop-shadow-sm">
            TierCraft <span className="opacity-70">AI</span>
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto font-medium">
            Generate strategic, value-based pricing tiers with AI.
          </p>
        </header>

        <section className="bg-white/90 backdrop-blur-sm p-10 rounded-[2.5rem] shadow-xl shadow-navy/5 border border-slate-200 mb-12 transform transition-all">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-8">
              <div className="group">
                <label className="flex items-center text-xs font-black text-secondary mb-3 uppercase tracking-wider">
                  <Layout size={14} className="mr-2" />
                  Product Type
                </label>
                <input
                  type="text"
                  placeholder="e.g. CRM for Photographers"
                  className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-navy/5 focus:border-navy transition-all duration-300 outline-none text-lg text-navy placeholder:text-slate-400 font-medium"
                  value={formData.product_type}
                  onChange={(e) => setFormData({ ...formData, product_type: e.target.value })}
                />
              </div>
              <div className="group">
                <label className="flex items-center text-xs font-black text-secondary mb-3 uppercase tracking-wider">
                  <Target size={14} className="mr-2" />
                  Target Market
                </label>
                <select
                  className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-navy/5 focus:border-navy transition-all duration-300 outline-none bg-white text-lg appearance-none cursor-pointer text-navy font-medium"
                  value={formData.target_market}
                  onChange={(e) => setFormData({ ...formData, target_market: e.target.value })}
                >
                  <option value="Freelancers">Freelancers</option>
                  <option value="SMBs">SMBs</option>
                  <option value="Enterprise">Enterprise</option>
                  <option value="Students">Students</option>
                  <option value="Non-profits">Non-profits</option>
                </select>
              </div>
              <div className="group">
                <label className="flex items-center text-xs font-black text-secondary mb-3 uppercase tracking-wider">
                  <Globe size={14} className="mr-2" />
                  Country/Region
                </label>
                <input
                  type="text"
                  placeholder="e.g. USA, Global"
                  className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-navy/5 focus:border-navy transition-all duration-300 outline-none text-lg text-navy placeholder:text-slate-400 font-medium"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                />
              </div>
            </div>
            <div className="flex flex-col h-full">
              <label className="flex items-center text-xs font-black text-secondary mb-3 uppercase tracking-wider">
                <ListChecks size={14} className="mr-2" />
                Key Features (one per line)
              </label>
              <textarea
                placeholder="Cloud Storage&#10;Unlimited Users&#10;API Access"
                rows={8}
                className="flex-1 w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-navy/5 focus:border-navy transition-all duration-300 outline-none resize-none text-lg text-navy placeholder:text-slate-400 font-medium"
                value={formData.features}
                onChange={(e) => setFormData({ ...formData, features: e.target.value })}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-5 mt-12 justify-center">
            <button
              onClick={() => handleSubmit("generate")}
              disabled={loading || !formData.product_type}
              className="bg-navy text-white px-12 py-4 rounded-2xl font-black text-lg hover:bg-navy-hover transition-all disabled:opacity-50 shadow-xl shadow-navy/20 active:scale-95 flex items-center group"
            >
              {loading ? (
                <>
                  <Loader2 size={24} className="mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  {result ? "Regenerate" : "Craft Pricing"}
                </>
              )}
            </button>
            {result && (
                <button
                onClick={() => handleSubmit("cheaper")}
                disabled={loading}
                className="bg-white text-navy border-4 border-navy border-opacity-10 px-10 py-4 rounded-2xl font-black text-lg hover:bg-navy-light transition-all disabled:opacity-50 active:scale-95 flex items-center"
                >
                <DollarSign size={20} className="mr-2" />
                Make it cheaper
                </button>
            )}
          </div>
        </section>

        {error && (
          <div className="bg-red-50 border-2 border-red-100 p-6 mb-12 rounded-3xl flex items-start animate-in fade-in zoom-in duration-300">
            <AlertCircle className="text-red-500 mr-4 mt-1 shrink-0" size={24} />
            <div>
                <h3 className="text-red-800 font-black mb-1">Configuration Error</h3>
                <p className="text-red-700 font-medium">{error}</p>
            </div>
          </div>
        )}

        {loading && (
          <div id="loading-section" className="flex flex-col items-center justify-center py-32 space-y-8 animate-in fade-in zoom-in duration-500">
            <div className="flex space-x-3">
              <div className="w-4 h-12 bg-navy rounded-full animate-bounce-subtle" style={{ animationDelay: '0s' }}></div>
              <div className="w-4 h-12 bg-navy/60 rounded-full animate-bounce-subtle" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-4 h-12 bg-navy/30 rounded-full animate-bounce-subtle" style={{ animationDelay: '0.2s' }}></div>
            </div>
            <div className="text-center">
              <h3 className="text-2xl font-black text-navy uppercase tracking-widest animate-pulse">Analyzing</h3>
              <p className="text-gray-500 font-medium">Searching market data & calibrating tiers...</p>
            </div>
          </div>
        )}

        {result && !loading && (
          <div id="results-section" className="space-y-12 animate-in fade-in duration-700 slide-in-from-bottom-5">
            <div>
                <h2 className="text-3xl font-black text-navy mb-8 flex items-center">
                    <span className="w-10 h-10 bg-navy text-white rounded-xl flex items-center justify-center mr-4 text-lg">1</span>
                    Recommended Pricing
                </h2>
                <PricingCards tiers={result.tiers} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <div className="bg-white p-10 rounded-[2.5rem] border border-gray-200 shadow-xl shadow-navy/5">
                    <h3 className="text-[10px] font-black text-secondary uppercase tracking-[0.2em] mb-6 font-mono flex items-center">
                        Strategic Positioning
                    </h3>
                    <p className="text-2xl font-bold text-navy leading-snug">"{result.positioning}"</p>
                    
                    <div className="mt-10 pt-10 border-t border-gray-100">
                        <h3 className="text-[10px] font-black text-secondary uppercase tracking-[0.2em] mb-6 font-mono">Why this works</h3>
                        <ul className="space-y-4">
                            {result.reasoning.map((reason, i) => (
                                <li key={i} className="flex items-start text-sm font-bold text-slate-600">
                                    <span className="w-6 h-6 bg-navy text-white rounded-lg flex items-center justify-center mr-4 shrink-0 text-[10px] font-black">✓</span>
                                    {reason}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-xl shadow-navy/5">
                    <h3 className="text-[10px] font-black text-secondary uppercase tracking-[0.2em] mb-2 font-mono">Internal Quality Audit</h3>
                    <p className="text-sm text-slate-400 font-medium mb-8">AI Scoring Model</p>
                    <ScoreMeters scores={result.quality_scores} />
                    
                    <div className="mt-10 p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                        <h4 className="text-[10px] font-black text-secondary uppercase tracking-[0.2em] mb-4 opacity-70">Market Context</h4>
                        <div className="flex flex-wrap gap-2">
                            {result.market_summary.map((summary, i) => (
                                <span key={i} className="text-[10px] font-black uppercase tracking-wider bg-white text-navy px-4 py-2 rounded-full border border-slate-200 shadow-sm">
                                    {summary}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
