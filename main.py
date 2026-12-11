import json, os, re
import anthropic
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="ProofLens API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY from environment

PROMPT = """You are a careful fact-checker. From the text below:
1. Extract up to 5 important, checkable factual claims.
2. Search the web and use reliable sources (reputable news, government, scientific, fact-checking sites).
3. For each claim give a verdict: "supported", "contradicted" or "unverified".
Reply with ONLY JSON, no other text:
{"claims":[{"claim":"...","verdict":"supported|contradicted|unverified","explanation":"2-3 sentences on why","sources":[{"title":"...","url":"https://..."}]}]}

TEXT:
"""

class Req(BaseModel):
    text: str

@app.get("/")
def health():
    return {"status": "ProofLens API is running"}

@app.post("/verify")
def verify(req: Req):
    text = req.text.strip()[:6000]
    if len(text) < 10:
        raise HTTPException(400, "Text too short")
    try:
        msg = client.messages.create(
            model="claude-sonnet-4-6", max_tokens=3000,
            tools=[{"type": "web_search_20250305", "name": "web_search", "max_uses": 5}],
            messages=[{"role": "user", "content": PROMPT + text}],
        )
        out = "".join(b.text for b in msg.content if b.type == "text")
        data = json.loads(re.search(r"\{.*\}", out, re.S).group(0))
        return data
    except Exception as e:
        raise HTTPException(500, f"Verification failed: {e}")
