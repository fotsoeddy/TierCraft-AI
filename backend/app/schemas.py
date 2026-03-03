from pydantic import BaseModel, Field
from typing import List, Optional, Union

class PricingRequest(BaseModel):
    product_type: str
    target_market: str
    country: str
    features: List[str]
    action: str = Field(pattern="^(generate|regenerate|cheaper)$")

class PricingTier(BaseModel):
    name: str
    monthly_price: Union[str, float, int]
    yearly_price: Union[str, float, int]
    currency: str
    description: str
    features: List[str]

class QualityScores(BaseModel):
    affordability: float
    clarity: float
    market_fit: float

class PricingResponse(BaseModel):
    market_summary: List[str]
    positioning: str
    tiers: List[PricingTier]
    reasoning: List[str]
    quality_scores: QualityScores
