import { PricingTier } from "../app/types";

export default function PricingCards({ tiers }: { tiers: PricingTier[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 my-10">
      {tiers.map((tier) => (
        <div
          key={tier.name}
          className={`relative flex flex-col p-8 bg-white rounded-2xl border ${
            tier.name.toLowerCase() === "pro"
              ? "border-navy ring-1 ring-navy shadow-xl scale-105 z-10"
              : "border-gray-200 shadow-sm"
          }`}
        >
          {tier.name.toLowerCase() === "pro" && (
            <div className="absolute top-0 right-8 -translate-y-1/2 bg-navy text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              Best Value
            </div>
          )}
          <div className="mb-6">
            <h3 className="text-xl font-bold text-gray-900">{tier.name}</h3>
            <p className="mt-2 text-sm text-gray-500 min-h-[40px]">{tier.description}</p>
          </div>
          <div className="mb-8">
            <div className="flex items-baseline">
              <span className="text-4xl font-extrabold text-navy">
                {tier.currency}
                {tier.monthly_price}
              </span>
              <span className="ml-1 text-gray-500 text-sm">/mo</span>
            </div>
            <div className="mt-1 text-sm text-gray-400">
                {tier.currency}{tier.yearly_price}/yr billed annually
            </div>
          </div>
          <ul className="flex-1 space-y-4 mb-8">
            {tier.features.map((feature, i) => (
              <li key={i} className="flex items-start text-sm text-gray-600">
                <svg
                  className="w-5 h-5 text-navy mr-3 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                {feature}
              </li>
            ))}
          </ul>
          <button
            className={`w-full py-3 px-4 rounded-xl font-semibold transition-colors ${
              tier.name.toLowerCase() === "pro"
                ? "bg-navy text-white hover:bg-navy-hover"
                : "border-2 border-navy text-navy hover:bg-navy-light"
            }`}
          >
            Get Started
          </button>
        </div>
      ))}
    </div>
  );
}
