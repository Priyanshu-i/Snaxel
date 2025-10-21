# main.py

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from duckduckgo_search import DDGS
from typing import Optional, List, Dict
import os
import requests 

app = FastAPI()

# --- Configuration ---

GIPHY_API_KEY = os.environ.get("GIPHY_API_KEY", "1biR8mFQckgRQz6GpkLxjZ3uD7NIwQDt")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", os.environ.get("FRONTEND_URL", "*")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Real GIF Search Function ---
def search_giphy(query: str, limit: int = 5) -> List[Dict]:
    """Fetches real GIF search results from the Giphy API."""
    if not GIPHY_API_KEY:
        print("Giphy API key not set. Cannot perform real GIF search.")
        return []

    # Giphy Search Endpoint
    url = "https://api.giphy.com/v1/gifs/search"
    
    params = {
        "api_key": GIPHY_API_KEY,
        "q": query,
        "limit": limit,
        "rating": "pg", # You can adjust the content rating
        "lang": "en",
    }
    
    try:
        response = requests.get(url, params=params)
        response.raise_for_status() # Raises an HTTPError for bad responses (4xx or 5xx)
        data = response.json()
        
        gif_results = []
        for item in data.get("data", []):
            # Extract relevant information
            title = item.get("title", f"GIF for {query}")
            
            # Use the fixed_height or original URL for consistency
            gif_url = item.get("images", {}).get("fixed_height", {}).get("url")
            if not gif_url:
                gif_url = item.get("images", {}).get("original", {}).get("url")
            
            if gif_url:
                gif_results.append({
                    "title": title, 
                    "url": gif_url
                })
                
        return gif_results
        
    except requests.exceptions.RequestException as e:
        print(f"Giphy API Request Error: {e}")
        # In a production setting, you might log this error instead
        return [] # Return empty list on failure


# --- API Endpoint ---

@app.get("/")
async def root():
    return {"message": "Snaxel backend is running!"}

@app.get("/api/search")
async def api_search(
    q: str = Query(..., description="The search query."),
    type: str = Query(..., description="The type of search: 'news' or 'gif'."),
):
    if not q:
        raise HTTPException(status_code=400, detail="Query parameter 'q' is required.")

    if type == "news":
        try:
            with DDGS() as ddgs:
                # DDGS news returns a list of results. We take the first one
                # to match the client's expectation of a single post data structure.
                news_results = list(ddgs.news(q, max_results=1))
            
            if news_results:
                # Map DDGS result to the structure expected by the TS client's `searchNews`
                result = news_results[0]
                return {
                    "results": {
                        "title": result.get("title"),
                        "description": result.get("body"),
                        "image": result.get("image"),
                        "url": result.get("url"),
                    }
                }
            else:
                return {"results": None}

        except Exception as e:
            print(f"DDGS News Error: {e}")
            raise HTTPException(status_code=500, detail="Failed to fetch news from backend source.")

    elif type == "gif":
        # Using real Giphy API call
        gif_results = search_giphy(q)
        
        # Map real results to the structure expected by the TS client's `searchGifs`
        return {
            "results": [
                {"title": g["title"], "url": g["url"]}
                for g in gif_results
            ]
        }

    else:
        raise HTTPException(status_code=400, detail="Invalid 'type' parameter. Must be 'news' or 'gif'.")

# --- Run Command ---
# To run this locally:
# 1. Install dependencies: pip install fastapi uvicorn duckduckgo-search requests
# 2. Run the server: uvicorn main:app --reload --port 8000