import json
from typing import TypedDict, List, Dict, Any, Annotated
from langgraph.graph import StateGraph, END
from app.llm import get_llm_response
from app.schemas import PricingRequest, PricingResponse

class GraphState(TypedDict):
    input: PricingRequest
    market_analysis: List[str]
    pricing_draft: Dict[str, Any]
    evaluation: Dict[str, Any]
    iteration_count: int
    final_output: PricingResponse

def analyze_market(state: GraphState):
    request = state["input"]
    prompt = f"""
    Analyze the market for a SaaS product:
    Type: {request.product_type}
    Target Market: {request.target_market}
    Country: {request.country}
    Features: {", ".join(request.features)}
    
    Provide 3-5 market insights about competitor pricing and customer willingness to pay in JSON format.
    Return JSON: {{"insights": ["insight1", "insight2"]}}
    """
    response = get_llm_response(prompt)
    data = json.loads(response)
    return {**state, "market_analysis": data["insights"]}

def generate_tiers(state: GraphState):
    request = state["input"]
    insights = state["market_analysis"]
    
    cheaper_constraint = ""
    if request.action == "cheaper":
        cheaper_constraint = "STRICT CONSTRAINT: Make the pricing 20-30% cheaper than standard market rates. Focus on extreme affordability."

    prompt = f"""
    Generate 3 distinct pricing tiers (Starter, Pro, Business) for this SaaS product:
    Product: {request.product_type}
    Insights: {insights}
    Features: {", ".join(request.features)}
    {cheaper_constraint}
    
    You MUST return a JSON object that EXACTLY follows this structure:
    {{
        "market_summary": ["A list of 3-5 strings describing the market landscape"],
        "positioning": "A concise 1-sentence brand positioning statement",
        "reasoning": ["3-5 strings explaining why this pricing is strategic"],
        "quality_scores": {{
            "affordability": 85,
            "clarity": 90,
            "market_fit": 80
        }},
        "tiers": [
            {{
                "name": "Starter",
                "monthly_price": "9.99",
                "yearly_price": "99.00",
                "currency": "$",
                "description": "Perfect for individuals and small projects.",
                "features": ["Feature 1", "Feature 2"]
            }},
            {{
                "name": "Pro",
                "monthly_price": "29.99",
                "yearly_price": "299.00",
                "currency": "$",
                "description": "Best value for growing teams. Includes priority support.",
                "features": ["Everything in Starter", "Feature 3", "Feature 4"]
            }},
            {{
                "name": "Business",
                "monthly_price": "99.99",
                "yearly_price": "999.00",
                "currency": "$",
                "description": "Enterprise-grade features and security.",
                "features": ["Everything in Pro", "Feature 5", "Feature 6", "Custom SLA"]
            }}
        ]
    }}
    
    CRITICAL RULES:
    1. Every tier MUST have "monthly_price", "yearly_price", "currency", "description", and "features".
    2. Prices MUST be simple numbers or strings like "19.99" (NOT objects or dicts).
    3. The "currency" MUST be a symbol like "$", "€", or "£".
    4. NO FREE PLANS: The lowest tier must be a paid plan (e.g., $9, $19, etc.). DO NOT generate a free trial or free tier.
    5. Ensure the high-level fields "market_summary", "positioning", "reasoning", and "quality_scores" are also included.
    """
    response = get_llm_response(prompt)
    draft = json.loads(response)
    return {**state, "pricing_draft": draft}

def reality_check(state: GraphState):
    draft = state["pricing_draft"]
    request = state["input"]
    
    prompt = f"""
    Evaluate this pricing draft for:
    {draft}
    
    Action Target: {request.action}
    
    Score 0-100 for:
    1. Affordability
    2. Clarity
    3. Market Fit
    
    Return JSON: {{"scores": {{"affordability": N, "clarity": N, "market_fit": N}}, "pass": bool, "feedback": "if fail, why"}}
    If action is 'cheaper' and affordability is below 85, pass must be false.
    """
    response = get_llm_response(prompt)
    eval_data = json.loads(response)
    return {**state, "evaluation": eval_data}

def revise_tiers(state: GraphState):
    feedback = state["evaluation"]["feedback"]
    draft = state["pricing_draft"]
    request = state["input"]
    
    prompt = f"""
    Revise this pricing draft:
    {draft}
    
    Based on feedback: {feedback}
    Action: {request.action}
    
    Return a new improved draft in the same JSON format.
    """
    response = get_llm_response(prompt)
    new_draft = json.loads(response)
    return {**state, "pricing_draft": new_draft, "iteration_count": state["iteration_count"] + 1}

def finalize(state: GraphState):
    draft = state.get("pricing_draft", {})
    if not isinstance(draft, dict):
        draft = {}
        
    eval_data = state.get("evaluation", {})
    eval_scores = eval_data.get("scores")
    
    if not eval_scores or not isinstance(eval_scores, dict):
        eval_scores = draft.get("quality_scores", {"affordability": 70, "clarity": 70, "market_fit": 70})

    analysis = state.get("market_analysis", [])
    
    # Robustly handle tiers (could be a list or a dict from some LLMs)
    raw_tiers = draft.get("tiers", [])
    if isinstance(raw_tiers, dict):
        raw_tiers = list(raw_tiers.values())
    elif not isinstance(raw_tiers, list):
        raw_tiers = []

    processed_tiers = []
    for i, tier in enumerate(raw_tiers):
        if not isinstance(tier, dict): continue
        
        # Extremely defensive extraction
        t_name = tier.get("name") or tier.get("title") or f"Tier {i+1}"
        t_monthly = tier.get("monthly_price") or tier.get("price") or tier.get("monthly") or "0.00"
        t_yearly = tier.get("yearly_price") or tier.get("annual_price") or tier.get("yearly") or "0.00"
        t_currency = tier.get("currency") or "$"
        t_desc = tier.get("description") or tier.get("desc") or ""
        t_features = tier.get("features") or []
        
        # Ensure prices aren't dicts (sometimes LLMs return {"value": 10, "discount": ...})
        if isinstance(t_monthly, dict): t_monthly = str(t_monthly.get("value", "0.00"))
        if isinstance(t_yearly, dict): t_yearly = str(t_yearly.get("value", "0.00"))

        processed_tiers.append({
            "name": t_name,
            "monthly_price": str(t_monthly),
            "yearly_price": str(t_yearly),
            "currency": str(t_currency),
            "description": str(t_desc),
            "features": t_features if isinstance(t_features, list) else [str(t_features)]
        })

    # Final validation check for scores
    valid_scores = {
        "affordability": float(eval_scores.get("affordability", 70)),
        "clarity": float(eval_scores.get("clarity", 70)),
        "market_fit": float(eval_scores.get("market_fit", 70))
    }

    print(f"DEBUG: Finalizing results with {len(processed_tiers)} tiers.")
    
    final = PricingResponse(
        market_summary=draft.get("market_summary", analysis) if isinstance(draft.get("market_summary"), list) else analysis,
        positioning=str(draft.get("positioning", "Value-based pricing.")),
        tiers=processed_tiers,
        reasoning=draft.get("reasoning", []) if isinstance(draft.get("reasoning"), list) else [],
        quality_scores=valid_scores
    )
    return {**state, "final_output": final}

def should_revise(state: GraphState):
    if state["evaluation"]["pass"] or state["iteration_count"] >= 2:
        return "finalize"
    return "revise"

workflow = StateGraph(GraphState)

workflow.add_node("analyze_market", analyze_market)
workflow.add_node("generate_tiers", generate_tiers)
workflow.add_node("reality_check", reality_check)
workflow.add_node("revise_tiers", revise_tiers)
workflow.add_node("finalize", finalize)

workflow.set_entry_point("analyze_market")
workflow.add_edge("analyze_market", "generate_tiers")
workflow.add_edge("generate_tiers", "reality_check")
workflow.add_conditional_edges(
    "reality_check",
    should_revise,
    {
        "revise": "revise_tiers",
        "finalize": "finalize"
    }
)
workflow.add_edge("revise_tiers", "reality_check")
workflow.add_edge("finalize", END)

app_graph = workflow.compile()

async def run_pricing_agent(request: PricingRequest) -> PricingResponse:
    initial_state = {
        "input": request,
        "market_analysis": [],
        "pricing_draft": {},
        "evaluation": {},
        "iteration_count": 0,
        "final_output": None
    }
    result = await app_graph.ainvoke(initial_state)
    return result["final_output"]
