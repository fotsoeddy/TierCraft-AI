import json
from typing import TypedDict, List, Dict, Any, Annotated
from langgraph.graph import StateGraph, END
from backend.app.llm import get_llm_response
from backend.app.schemas import PricingRequest, PricingResponse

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
    Generate 3 pricing tiers (Starter, Pro, Business) for:
    Product: {request.product_type}
    Insights: {insights}
    Features: {", ".join(request.features)}
    {cheaper_constraint}
    
    Return JSON matching the PricingResponse schema but as a draft:
    {{
        "positioning": "text",
        "tiers": [{{ "name": "Starter", ... }}, {{ "name": "Pro", ... }}, {{ "name": "Business", ... }}],
        "reasoning": ["point1", "point2"]
    }}
    Ensure Pro is marked as 'Best value' in description or similar.
    Provide monthly and yearly prices.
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
    eval_scores = state["evaluation"]["scores"]
    analysis = state["market_analysis"]
    
    final = PricingResponse(
        market_summary=analysis,
        positioning=draft["positioning"],
        tiers=draft["tiers"],
        reasoning=draft["reasoning"],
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
