import { QualityScores } from "../app/types";
import { Gauge, Zap, Target } from "lucide-react";

export default function ScoreMeters({ scores }: { scores: QualityScores }) {
  const categories = [
    { label: "Affordability", value: scores.affordability, icon: Gauge },
    { label: "Clarity", value: scores.clarity, icon: Zap },
    { label: "Market Fit", value: scores.market_fit, icon: Target },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-8 p-6 bg-white rounded-xl border border-gray-100 shadow-sm">
      {categories.map((cat) => (
        <div key={cat.label} className="space-y-3">
          <div className="flex justify-between items-center text-sm font-semibold">
            <div className="flex items-center text-gray-700">
                <cat.icon size={16} className="mr-2 text-navy" />
                {cat.label}
            </div>
            <span className="text-navy">{cat.value}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2.5">
            <div
              className="bg-navy h-2.5 rounded-full transition-all duration-1000"
              style={{ width: `${cat.value}%` }}
            ></div>
          </div>
        </div>
      ))}
    </div>
  );
}
