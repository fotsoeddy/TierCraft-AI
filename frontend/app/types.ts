export interface PricingTier {
    name: string;
    monthly_price: string;
    yearly_price: string;
    currency: string;
    description: string;
    features: string[];
}

export interface QualityScores {
    affordability: number;
    clarity: number;
    market_fit: number;
}

export interface PricingResponse {
    market_summary: string[];
    positioning: string;
    tiers: PricingTier[];
    reasoning: string[];
    quality_scores: QualityScores;
}

export interface PricingRequest {
    product_type: string;
    target_market: string;
    country: string;
    features: string[];
    action: "generate" | "regenerate" | "cheaper";
}
