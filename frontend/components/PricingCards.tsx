import { PricingTier } from "../app/types";
import { CheckCircle2, ArrowRight } from "lucide-react";

export default function PricingCards({ tiers }: { tiers: PricingTier[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-10 my-16 relative">
      {tiers.map((tier) => (
        <div
          key={tier.name}
          className={`relative flex flex-col p-10 rounded-[3rem] transition-all duration-700 hover:translate-y-[-10px] group ${
            tier.name.toLowerCase() === "pro"
              ? "bg-gradient-to-br from-blue-600 to-indigo-800 text-white shadow-[0_20px_60px_rgba(59,130,246,0.4)] scale-110 z-10 border border-white/20"
              : "bg-white/5 backdrop-blur-3xl border border-white/10 shadow-2xl"
          }`}
        >
          {tier.name.toLowerCase() === "pro" && (
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-yellow-400 text-navy text-[10px] font-black px-6 py-2 rounded-full uppercase tracking-[0.3em] shadow-[0_0_20px_rgba(250,204,21,0.4)]">
              Recommended
            </div>
          )}
          <div className="mb-10">
            <h3 className="text-3xl font-black tracking-tighter mb-2">
              {tier.name}
            </h3>
            <p className={`text-sm font-medium leading-relaxed ${tier.name.toLowerCase() === "pro" ? "text-white/80" : "text-white/40"}`}>
              {tier.description}
            </p>
          </div>
          <div className="mb-12">
            <div className="flex items-baseline gap-2">
              <span className="text-6xl font-black tracking-tighter">
                {tier.currency}{tier.monthly_price}
              </span>
              <span className="text-xs font-black uppercase tracking-widest opacity-40">/mo</span>
            </div>
          </div>
          <ul className="flex-1 space-y-6 mb-12">
            {tier.features.map((feature, i) => (
              <li key={i} className="flex items-start text-sm font-bold">
                <CheckCircle2 className={`w-5 h-5 mr-4 shrink-0 mt-0.5 ${tier.name.toLowerCase() === "pro" ? "text-yellow-400" : "text-blue-400"}`} />
                <span className={tier.name.toLowerCase() === "pro" ? "text-white" : "text-white/70"}>{feature}</span>
              </li>
            ))}
          </ul>
          <button
            className={`w-full py-6 px-8 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center group/btn ${
              tier.name.toLowerCase() === "pro"
                ? "bg-white text-navy hover:bg-yellow-400 shadow-xl"
                : "bg-white/10 text-white border border-white/20 hover:bg-white/20"
            }`}
          >
            Start Now
            <ArrowRight size={18} className="ml-2 group-hover/btn:translate-x-2 transition-transform" />
          </button>
        </div>
      ))}
    </div>
  );
}
