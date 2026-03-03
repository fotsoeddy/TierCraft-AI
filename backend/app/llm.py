from openai import OpenAI
from backend.app.settings import settings

client = OpenAI(api_key=settings.OPENAI_API_KEY)

def get_llm_response(prompt: str, model: str = "o4-mini"):
    # This is a simple wrapper for o4-mini
    response = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"}
    )
    return response.choices[0].message.content
