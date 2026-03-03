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
    <main className="min-h-screen text-white pb-20 relative">
      <div className="mesh-container">
        <div className="mesh-blob mesh-blob-1"></div>
        <div className="mesh-blob mesh-blob-2"></div>
        <div className="mesh-blob mesh-blob-3"></div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 pt-20">
        <header className="text-center mb-20 animate-in fade-in slide-in-from-top duration-1000">
          <h1 className="text-8xl font-black tracking-tighter mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-white/80 to-white/40">
            TierCraft <span className="text-blue-400">AI</span>
          </h1>
          <p className="text-2xl text-white/50 max-w-2xl mx-auto font-light tracking-wide italic">
            "The future of pricing, orchestrated by intelligence."
          </p>
        </header>

        <section className="bg-white/5 backdrop-blur-3xl p-12 rounded-[3.5rem] border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.3)] mb-16 transform transition-all">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-10">
              <div className="group">
                <label className="flex items-center text-[10px] font-black text-white/40 mb-3 uppercase tracking-[0.3em] font-mono">
                  01 // Product Type
                </label>
                <input
                  type="text"
                  placeholder="e.g. CRM for Photographers"
                  className="w-full px-8 py-5 rounded-2xl bg-white/5 border border-white/10 focus:bg-white/10 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-400 transition-all duration-500 outline-none text-xl text-white placeholder:text-white/20"
                  value={formData.product_type}
                  onChange={(e) => setFormData({ ...formData, product_type: e.target.value })}
                />
              </div>
              <div className="group">
                <label className="flex items-center text-[10px] font-black text-white/40 mb-3 uppercase tracking-[0.3em] font-mono">
                  02 // Target Market
                </label>
                <select
                  className="w-full px-8 py-5 rounded-2xl bg-white/5 border border-white/10 focus:bg-white/10 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-400 transition-all duration-500 outline-none text-xl text-white appearance-none cursor-pointer"
                  value={formData.target_market}
                  onChange={(e) => setFormData({ ...formData, target_market: e.target.value })}
                >
                  <option value="Freelancers" className="bg-navy">Freelancers</option>
                  <option value="SMBs" className="bg-navy">SMBs</option>
                  <option value="Enterprise" className="bg-navy">Enterprise</option>
                  <option value="Students" className="bg-navy">Students</option>
                  <option value="Non-profits" className="bg-navy">Non-profits</option>
                </select>
              </div>
              <div className="group">
                <label className="flex items-center text-[10px] font-black text-white/40 mb-3 uppercase tracking-[0.3em] font-mono">
                  03 // Country / Region
                </label>
                <input
                  type="text"
                  placeholder="e.g. USA, Global"
                  className="w-full px-8 py-5 rounded-2xl bg-white/5 border border-white/10 focus:bg-white/10 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-400 transition-all duration-500 outline-none text-xl text-white placeholder:text-white/20"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                />
              </div>
            </div>
            <div className="flex flex-col h-full">
              <label className="flex items-center text-[10px] font-black text-white/40 mb-3 uppercase tracking-[0.3em] font-mono">
                04 // Key Capabilities
              </label>
              <textarea
                placeholder="Cloud Storage&#10;Unlimited Users&#10;API Access"
                rows={8}
                className="flex-1 w-full px-8 py-5 rounded-3xl bg-white/5 border border-white/10 focus:bg-white/10 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-400 transition-all duration-500 outline-none resize-none text-xl text-white placeholder:text-white/20"
                value={formData.features}
                onChange={(e) => setFormData({ ...formData, features: e.target.value })}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-8 mt-16 justify-center">
            <button
              onClick={() => handleSubmit("generate")}
              disabled={loading || !formData.product_type}
              className="bg-blue-600 text-white px-12 py-5 rounded-2xl font-black text-xl hover:bg-blue-500 transition-all disabled:opacity-50 shadow-[0_0_30px_rgba(59,130,246,0.5)] hover:shadow-[0_0_50px_rgba(59,130,246,0.7)] active:scale-95 flex items-center group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
              {loading ? (
                <>
                  <Loader2 size={24} className="mr-3 animate-spin" />
                  Calibrating...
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
                className="bg-white/10 backdrop-blur-xl text-white border border-white/20 px-12 py-5 rounded-2xl font-black text-xl hover:bg-white/20 transition-all disabled:opacity-50 active:scale-95 flex items-center"
                >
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
          <div className="flex flex-col items-center justify-center py-40 space-y-12 animate-in fade-in zoom-in duration-700">
            <div className="flex items-end space-x-4 h-16">
              <div className="w-5 bg-blue-500 rounded-full animate-bounce-subtle h-8" style={{ animationDelay: '0s' }}></div>
              <div className="w-5 bg-purple-500 rounded-full animate-bounce-subtle h-12" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-5 bg-blue-400 rounded-full animate-bounce-subtle h-6" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-5 bg-indigo-500 rounded-full animate-bounce-subtle h-10" style={{ animationDelay: '0.3s' }}></div>
            </div>
            <div className="text-center">
              <h3 className="text-4xl font-black text-white uppercase tracking-[0.5em] animate-pulse">Analyzing</h3>
              <p className="text-white/40 font-mono text-sm mt-4 tracking-widest">QUERYING_MARKET_INTELLIGENCE // CALIBRATING_MODELS</p>
            </div>
          </div>
        )}

        {result && !loading && (
          <div className="space-y-20 animate-in fade-in zoom-in duration-1000 slide-in-from-bottom-10">
            <div>
                <div className="flex flex-col items-center mb-12">
                    <div className="w-12 h-1 bg-blue-500 rounded-full mb-6"></div>
                    <h2 className="text-4xl font-black tracking-tighter uppercase">Market Calibration Results</h2>
                </div>
                <PricingCards tiers={result.tiers} />
            </div>
 
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div className="bg-white/5 backdrop-blur-3xl p-12 rounded-[3rem] border border-white/10 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full"></div>
                    <h3 className="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em] mb-8 font-mono flex items-center">
                        <span className="w-2 h-2 bg-blue-400 rounded-full mr-3 animate-pulse"></span>
                        Strategic Positioning
                    </h3>
                    <p className="text-3xl font-bold leading-tight text-white/90">"{result.positioning}"</p>
                    
                    <div className="mt-12 pt-12 border-t border-white/10">
                        <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-8 font-mono">Execution Logic</h3>
                        <ul className="space-y-6">
                            {result.reasoning.map((reason, i) => (
                                <li key={i} className="flex items-start text-sm font-medium text-white/60 hover:text-white transition-colors">
                                    <span className="w-6 h-6 bg-blue-500/20 text-blue-400 rounded-lg flex items-center justify-center mr-4 shrink-0 text-xs font-black">0{i+1}</span>
                                    {reason}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
 
                <div className="bg-white/5 backdrop-blur-3xl p-12 rounded-[3rem] border border-white/10 shadow-2xl relative overflow-hidden group">
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/10 blur-3xl rounded-full"></div>
                    <h3 className="text-[10px] font-black text-purple-400 uppercase tracking-[0.4em] mb-8 font-mono flex items-center">
                        <span className="w-2 h-2 bg-purple-400 rounded-full mr-3 animate-pulse"></span>
                        Model Validation
                    </h3>
                    <p className="text-sm text-white/40 font-medium mb-10 tracking-wide uppercase">Proprietary AI Quality Audit</p>
                    <ScoreMeters scores={result.quality_scores} />
                    
                    <div className="mt-12 p-8 bg-gradient-to-br from-indigo-900/40 to-navy/40 rounded-[2.5rem] border border-white/5 shadow-2xl">
                        <h4 className="text-[10px] font-black uppercase tracking-[0.4em] mb-6 text-white/30 font-mono">Market Context</h4>
                        <div className="flex flex-wrap gap-3">
                            {result.market_summary.map((summary, i) => (
                                <span key={i} className="text-[9px] font-black uppercase tracking-widest bg-white/5 text-white/80 px-5 py-2.5 rounded-full border border-white/10 hover:bg-white/10 transition-colors">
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
