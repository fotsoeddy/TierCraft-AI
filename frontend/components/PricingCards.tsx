import { PricingTier } from "../app/types";
import { CheckCircle2, ArrowRight } from "lucide-react";

export default function PricingCards({ tiers }: { tiers: PricingTier[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 my-10 relative">
      {tiers.map((tier) => (
        <div
          key={tier.name}
          className={`relative flex flex-col p-8 rounded-[2rem] transition-all duration-500 hover:translate-y-[-8px] hover:shadow-2xl ${
            tier.name.toLowerCase() === "pro"
              ? "bg-navy text-white shadow-blue-900/40 shadow-2xl scale-105 z-10"
              : "bg-white/80 backdrop-blur-xl border border-white/50 shadow-xl"
          }`}
        >
          {tier.name.toLowerCase() === "pro" && (
            <div className="absolute top-0 right-10 -translate-y-1/2 bg-yellow-400 text-navy text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-[0.2em] shadow-lg">
              Most Popular
            </div>
          )}
          <div className="mb-8">
            <h3 className={`text-2xl font-black tracking-tight ${tier.name.toLowerCase() === "pro" ? "text-white" : "text-navy"}`}>
              {tier.name}
            </h3>
            <p className={`mt-2 text-sm font-medium leading-relaxed opacity-70`}>{tier.description}</p>
          </div>
          <div className="mb-10">
            <div className="flex items-baseline gap-1">
              <span className="text-5xl font-black tracking-tighter">
                {tier.currency}{tier.monthly_price}
              </span>
              <span className="text-sm font-bold opacity-60">/month</span>
            </div>
            <div className="mt-2 text-xs font-bold uppercase tracking-widest opacity-40">
                {tier.currency}{tier.yearly_price} billed annually
            </div>
          </div>
          <ul className="flex-1 space-y-5 mb-10">
            {tier.features.map((feature, i) => (
              <li key={i} className="flex items-start text-sm font-semibold">
                <CheckCircle2 className={`w-5 h-5 mr-3 shrink-0 ${tier.name.toLowerCase() === "pro" ? "text-yellow-400" : "text-navy"}`} />
                <span className="opacity-80">{feature}</span>
              </li>
            ))}
          </ul>
          <button
            className={`w-full py-5 px-6 rounded-2xl font-black text-sm uppercase tracking-widest transition-all flex items-center justify-center group ${
              tier.name.toLowerCase() === "pro"
                ? "bg-white text-navy hover:bg-yellow-400"
                : "bg-navy text-white hover:bg-navy-hover shadow-lg shadow-navy/20"
            }`}
          >
            Select Plan
            <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      ))}
    </div>
  );
}
