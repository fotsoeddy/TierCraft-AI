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
    country: "",
    features: "",
  });

  const handleSubmit = async (action: "generate" | "regenerate" | "cheaper") => {
    setLoading(true);
    setError(null);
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
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900 pb-20 relative overflow-hidden">
      {/* Background with Image Overlay */}
      <div className="absolute inset-0 z-0 opacity-10 pointer-events-none">
        <img 
          src="https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&q=80&w=2000" 
          alt="background" 
          className="w-full h-full object-cover"
        />
      </div>
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-navy/5 to-transparent pointer-events-none"></div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 pt-16">
        <header className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-navy-light text-navy text-sm font-bold mb-6 animate-bounce">
            <Sparkles size={16} className="mr-2" />
            AI-Powered Pricing Intelligence
          </div>
          <h1 className="text-6xl font-black text-navy tracking-tight mb-4 drop-shadow-sm">
            TierCraft <span className="text-navy/80">AI</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto font-medium">
            Orchestrate value-based pricing tiers with LangGraph and OpenAI.
          </p>
        </header>

        <section className="bg-white/80 backdrop-blur-md p-10 rounded-[2.5rem] shadow-2xl shadow-navy/5 border border-white/50 mb-12 transform transition-all">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-8">
              <div className="group">
                <label className="flex items-center text-xs font-black text-navy/60 mb-3 uppercase tracking-[0.2em]">
                  <Layout size={14} className="mr-2" />
                  Product Type
                </label>
                <input
                  type="text"
                  placeholder="e.g. CRM for Photographers"
                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white focus:ring-4 focus:ring-navy/5 focus:border-navy transition-all duration-300 outline-none text-lg"
                  value={formData.product_type}
                  onChange={(e) => setFormData({ ...formData, product_type: e.target.value })}
                />
              </div>
              <div className="group">
                <label className="flex items-center text-xs font-black text-navy/60 mb-3 uppercase tracking-[0.15em]">
                  <Target size={14} className="mr-2" />
                  Target Market
                </label>
                <select
                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white focus:ring-4 focus:ring-navy/5 focus:border-navy transition-all duration-300 outline-none bg-white text-lg appearance-none cursor-pointer"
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
                <label className="flex items-center text-xs font-black text-navy/60 mb-3 uppercase tracking-[0.15em]">
                  <Globe size={14} className="mr-2" />
                  Country/Region
                </label>
                <input
                  type="text"
                  placeholder="e.g. USA, Global"
                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white focus:ring-4 focus:ring-navy/5 focus:border-navy transition-all duration-300 outline-none text-lg"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                />
              </div>
            </div>
            <div className="flex flex-col h-full">
              <label className="flex items-center text-xs font-black text-navy/60 mb-3 uppercase tracking-[0.15em]">
                <ListChecks size={14} className="mr-2" />
                Key Features (one per line)
              </label>
              <textarea
                placeholder="Cloud Storage&#10;Unlimited Users&#10;API Access"
                rows={8}
                className="flex-1 w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white focus:ring-4 focus:ring-navy/5 focus:border-navy transition-all duration-300 outline-none resize-none text-lg"
                value={formData.features}
                onChange={(e) => setFormData({ ...formData, features: e.target.value })}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-5 mt-12 justify-center">
            <button
              onClick={() => handleSubmit("generate")}
              disabled={loading || !formData.product_type}
              className="bg-navy text-white px-10 py-4 rounded-2xl font-black text-lg hover:bg-navy-hover transition-all disabled:opacity-50 shadow-xl shadow-navy/30 active:scale-95 flex items-center group"
            >
              {loading ? (
                <>
                  <Loader2 size={24} className="mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  {result ? (
                    <>
                      <RefreshCw size={24} className="mr-2" />
                      Regenerate
                    </>
                  ) : (
                    <>
                      <Sparkles size={24} className="mr-2" />
                      Craft My Pricing
                    </>
                  )}
                </>
              )}
            </button>
            {result && (
                <button
                onClick={() => handleSubmit("cheaper")}
                disabled={loading}
                className="bg-white text-navy border-4 border-navy/10 px-10 py-4 rounded-2xl font-black text-lg hover:bg-navy-light hover:border-navy transition-all disabled:opacity-50 active:scale-95 flex items-center"
                >
                <DollarSign size={24} className="mr-2" />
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
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="w-12 h-12 border-4 border-navy border-t-transparent rounded-full animate-spin"></div>
            <p className="text-navy font-bold animate-pulse">Analyzing market data...</p>
          </div>
        )}

        {result && !loading && (
          <div className="space-y-12 animate-in fade-in duration-700 slide-in-from-bottom-5">
            <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                    <span className="w-8 h-8 bg-navy text-white rounded-lg flex items-center justify-center mr-3 text-sm">1</span>
                    Suggested Pricing Tiers
                </h2>
                <PricingCards tiers={result.tiers} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                    <h3 className="text-xl font-bold text-navy mb-4">Positioning Statement</h3>
                    <p className="text-gray-700 italic leading-relaxed">"{result.positioning}"</p>
                    
                    <h3 className="text-xl font-bold text-navy mt-8 mb-4">Why this works</h3>
                    <ul className="space-y-3">
                        {result.reasoning.map((reason, i) => (
                            <li key={i} className="flex items-start text-sm text-gray-600">
                                <span className="text-navy mr-2">•</span>
                                {reason}
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                    <h3 className="text-xl font-bold text-navy mb-2">Quality Scores</h3>
                    <p className="text-sm text-gray-500 mb-6">AI evaluation based on current market trends.</p>
                    <ScoreMeters scores={result.quality_scores} />
                    
                    <div className="mt-8 p-4 bg-navy-light rounded-2xl border border-navy/10">
                        <h4 className="text-sm font-bold text-navy mb-2">Market Summary</h4>
                        <div className="flex flex-wrap gap-2">
                            {result.market_summary.map((summary, i) => (
                                <span key={i} className="text-xs bg-white text-navy px-3 py-1 rounded-full border border-navy/20">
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
