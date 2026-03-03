import { QualityScores } from "../app/types";
import { Gauge, Zap, Target } from "lucide-react";

export default function ScoreMeters({ scores }: { scores: QualityScores }) {
  const categories = [
    { label: "Affordability", value: scores.affordability, icon: Gauge },
    { label: "Clarity", value: scores.clarity, icon: Zap },
    { label: "Market Fit", value: scores.market_fit, icon: Target },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-8 p-8 bg-gray-50/50 rounded-[2rem] border border-gray-100">
      {categories.map((cat) => (
        <div key={cat.label} className="space-y-4">
          <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest">
            <div className="flex items-center text-navy/60">
                <cat.icon size={14} className="mr-2" />
                {cat.label}
            </div>
            <span className="text-navy">{cat.value}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(0,0,128,0.2)] ${
                cat.value > 80 ? "bg-navy" : cat.value > 60 ? "bg-navy/70" : "bg-navy/40"
              }`}
              style={{ width: `${cat.value}%` }}
            ></div>
          </div>
        </div>
      ))}
    </div>
  );
}
