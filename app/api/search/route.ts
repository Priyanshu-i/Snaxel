import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get("q")
  const type = searchParams.get("type") || "news"
  const page = Number.parseInt(searchParams.get("page") || "0")

  if (!query) {
    return NextResponse.json({ error: "Query parameter required" }, { status: 400 })
  }

  try {
    if (type === "gif") {
      const giphyKey = process.env.GIPHY_API_KEY
      if (!giphyKey) {
        return NextResponse.json({ error: "Giphy API key not configured" }, { status: 500 })
      }

      const offset = page * 10
      const giphyResponse = await fetch(
        `https://api.giphy.com/v1/gifs/search?q=${encodeURIComponent(query)}&limit=10&offset=${offset}&api_key=${giphyKey}&rating=pg`,
      )

      if (!giphyResponse.ok) {
        throw new Error("Giphy API error")
      }

      const giphyData = await giphyResponse.json()
      const gifs = giphyData.data.map((gif: any) => ({
        id: gif.id,
        url: gif.images.fixed_height.url || gif.images.original.url,
        title: gif.title || `GIF for ${query}`,
        source: "Giphy",
      }))

      return NextResponse.json({ results: gifs, type: "gif", total: giphyData.pagination?.total_count || 0 })
    } else {
      const ddgNewsResponse = await fetch(
        `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_redirect=1&t=snaxel`,
      )

      if (!ddgNewsResponse.ok) {
        throw new Error("DuckDuckGo API error")
      }

      const ddgData = await ddgNewsResponse.json()

      const results = []

      // Add main result
      if (ddgData.AbstractText) {
        results.push({
          id: `main-${query}`,
          title: ddgData.Heading || query,
          description: ddgData.AbstractText,
          url: ddgData.AbstractURL || "",
          image: ddgData.Image || "",
          source: "DuckDuckGo",
        })
      }

      // Add related topics
      if (ddgData.RelatedTopics && Array.isArray(ddgData.RelatedTopics)) {
        ddgData.RelatedTopics.slice(0, 5).forEach((topic: any, idx: number) => {
          if (topic.Text) {
            results.push({
              id: `related-${query}-${idx}`,
              title: topic.FirstURL?.split("/").pop() || topic.Text.substring(0, 50),
              description: topic.Text,
              url: topic.FirstURL || "",
              image: topic.Icon?.URL || "",
              source: "DuckDuckGo",
            })
          }
        })
      }

      return NextResponse.json({
        results:
          results.length > 0
            ? results
            : [
                {
                  id: `fallback-${query}`,
                  title: query,
                  description: "No results found. Try a different search.",
                  source: "Snaxel",
                },
              ],
        type: "news",
      })
    }
  } catch (error) {
    console.error("Search API error:", error)
    return NextResponse.json(
      {
        results: [
          {
            id: "error",
            title: "Search Error",
            description: "Unable to fetch results. Please try again.",
            source: "Snaxel",
          },
        ],
        type,
      },
      { status: 200 },
    )
  }
}
