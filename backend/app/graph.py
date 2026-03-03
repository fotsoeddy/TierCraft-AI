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
    2. Prices should be strings (e.g., "19.99") or numbers.
    3. The "currency" MUST be a symbol like "$", "€", or "£".
    4. Ensure the high-level fields "market_summary", "positioning", "reasoning", and "quality_scores" are also included.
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
    draft = state["pricing_draft"]
    eval_scores = state.get("evaluation", {}).get("scores", {"affordability": 0, "clarity": 0, "market_fit": 0})
    analysis = state.get("market_analysis", [])
    
    # Ensure nested objects exist to prevent validation errors if LLM skips reality_check
    if not eval_scores:
        eval_scores = draft.get("quality_scores", {"affordability": 70, "clarity": 70, "market_fit": 70})

    # Validate tiers structure
    processed_tiers = []
    for tier in draft.get("tiers", []):
        processed_tiers.append({
            "name": tier.get("name", "Tier"),
            "monthly_price": tier.get("monthly_price", "0.00"),
            "yearly_price": tier.get("yearly_price", "0.00"),
            "currency": tier.get("currency", "$"),
            "description": tier.get("description", ""),
            "features": tier.get("features", [])
        })

    final = PricingResponse(
        market_summary=draft.get("market_summary", analysis),
        positioning=draft.get("positioning", "Value-based pricing for your SaaS."),
        tiers=processed_tiers,
        reasoning=draft.get("reasoning", []),
        quality_scores=eval_scores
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
