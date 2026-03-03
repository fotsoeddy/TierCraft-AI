from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.schemas import PricingRequest, PricingResponse
from backend.app.graph import run_pricing_agent

app = FastAPI(title="TierCraft AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/pricing", response_model=PricingResponse)
async def get_pricing(request: PricingRequest):
    return await run_pricing_agent(request)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
