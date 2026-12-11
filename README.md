# ProofLens

Paste a headline or claim → AI extracts the claims, checks them against reliable sources, and gives a verdict (supported / contradicted / unverified) with evidence links.

## Put the website live (no coding) – 5 steps
1. Create a free account on github.com and click **New repository**. Name it `prooflens`, keep it **Public**.
2. Click **uploading an existing file**, drag in `index.html`, `style.css`, `app.js` and the `backend` folder, then **Commit changes**.
3. Go to **Settings → Pages**.
4. Under *Branch*, choose **main** and **/ (root)**, then **Save**.
5. Wait 1–2 minutes. Your site is live at `https://YOUR-USERNAME.github.io/prooflens/`

At this point the site works in **demo mode** (sample results).

## Turn on real fact-checking (optional, needs the backend)
GitHub Pages can only host the website, not the Python server, so deploy `backend/` on a free host such as **Render.com**:
1. New → Web Service → connect your GitHub repo.
2. Root directory: `backend` · Build: `pip install -r requirements.txt` · Start: `uvicorn main:app --host 0.0.0.0 --port $PORT`
3. Add environment variable `ANTHROPIC_API_KEY` (from console.anthropic.com).
4. Copy your Render address and paste it into `API_URL` at the top of `app.js` on GitHub (pencil icon → edit → commit).

## Files
- `index.html` – page structure · `style.css` – design · `app.js` – logic
- `backend/main.py` – FastAPI server (claim extraction, source search, verdicts)
