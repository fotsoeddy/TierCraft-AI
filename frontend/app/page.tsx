"use client";

import { useState } from "react";
import { PricingRequest, PricingResponse } from "./types";
import PricingCards from "../components/PricingCards";
import ScoreMeters from "../components/ScoreMeters";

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
    <main className="min-h-screen bg-gray-50 text-gray-900 pb-20">
      <div className="max-w-6xl mx-auto px-4 pt-16">
        <header className="text-center mb-16">
          <h1 className="text-5xl font-extrabold text-navy tracking-tight mb-4">
            TierCraft AI
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Optimized SaaS pricing tiers orchestrated by LangGraph and OpenAI.
          </p>
        </header>

        <section className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 mb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                  Product Type
                </label>
                <input
                  type="text"
                  placeholder="e.g. CRM for Photographers, AI Video Editor"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-navy focus:border-transparent transition-all outline-none"
                  value={formData.product_type}
                  onChange={(e) => setFormData({ ...formData, product_type: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                  Target Market
                </label>
                <select
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-navy focus:border-transparent transition-all outline-none bg-white"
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
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                  Country/Region
                </label>
                <input
                  type="text"
                  placeholder="e.g. USA, Global, Europe"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-navy focus:border-transparent transition-all outline-none"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                Key Features (one per line)
              </label>
              <textarea
                placeholder="Cloud Storage&#10;Unlimited Users&#10;API Access&#10;Custom Branding"
                rows={8}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-navy focus:border-transparent transition-all outline-none resize-none"
                value={formData.features}
                onChange={(e) => setFormData({ ...formData, features: e.target.value })}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 mt-10 justify-center">
            <button
              onClick={() => handleSubmit("generate")}
              disabled={loading || !formData.product_type}
              className="bg-navy text-white px-8 py-3 rounded-xl font-bold hover:bg-navy-hover transition-all disabled:opacity-50 shadow-lg shadow-navy/20 active:scale-95"
            >
              {loading ? "Crafting..." : result ? "Regenerate" : "Generate Pricing"}
            </button>
            {result && (
                <button
                onClick={() => handleSubmit("cheaper")}
                disabled={loading}
                className="bg-white text-navy border-2 border-navy px-8 py-3 rounded-xl font-bold hover:bg-navy-light transition-all disabled:opacity-50 active:scale-95"
                >
                Make it cheaper
                </button>
            )}
          </div>
        </section>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-12 rounded-r-xl">
            <p className="text-red-700 font-medium">{error}</p>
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
