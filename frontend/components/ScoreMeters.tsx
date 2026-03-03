import { QualityScores } from "../app/types";
import { Gauge, Zap, Target } from "lucide-react";

export default function ScoreMeters({ scores }: { scores: QualityScores }) {
  const categories = [
    { label: "Affordability", value: scores.affordability, icon: Gauge },
    { label: "Clarity", value: scores.clarity, icon: Zap },
    { label: "Market Fit", value: scores.market_fit, icon: Target },
  ];

  return (
    <div className="space-y-8 my-10">
      {categories.map((cat) => (
        <div key={cat.label} className="space-y-4">
          <div className="flex justify-between items-end text-[10px] font-black uppercase tracking-[0.3em] font-mono">
            <div className="flex items-center text-white/40">
                <cat.icon size={14} className="mr-3 text-blue-400" />
                {cat.label}
            </div>
            <span className="text-white text-lg">{cat.value}%</span>
          </div>
          <div className="w-full bg-white/5 rounded-full h-3 overflow-hidden p-[2px] border border-white/5">
            <div
              className={`h-full rounded-full transition-all duration-[1500ms] ease-out shadow-[0_0_15px_rgba(59,130,246,0.3)] ${
                cat.label === "Affordability" ? "bg-gradient-to-r from-blue-600 to-blue-400" : 
                cat.label === "Clarity" ? "bg-gradient-to-r from-purple-600 to-purple-400" : 
                "bg-gradient-to-r from-indigo-600 to-indigo-400"
              }`}
              style={{ width: `${cat.value}%` }}
            ></div>
          </div>
        </div>
      ))}
    </div>
  );
}
