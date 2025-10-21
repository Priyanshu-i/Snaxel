export async function searchNews(query: string, page = 0) {
  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&type=news&page=${page}`)
    if (!response.ok) throw new Error("Failed to search news")
    return await response.json()
  } catch (error) {
    console.error("News search error:", error)
    return { results: [] }
  }
}

export async function searchGifs(query: string, page = 0) {
  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&type=gif&page=${page}`)
    if (!response.ok) throw new Error("Failed to search gifs")
    return await response.json()
  } catch (error) {
    console.error("GIF search error:", error)
    return { results: [] }
  }
}

export async function generatePostsFromInterests(interests: string[], pageNum = 0) {
  try {
    const posts = []

    for (let i = 0; i < Math.min(interests.length, 5); i++) {
      const interest = interests[(pageNum * 5 + i) % interests.length]

      // Get news
      const newsResult = await searchNews(interest, pageNum)
      if (newsResult?.results && Array.isArray(newsResult.results)) {
        // Add multiple news items
        newsResult.results.slice(0, 2).forEach((newsItem: any, idx: number) => {
          if (newsItem.title && newsItem.description) {
            posts.push({
              id: `news-${pageNum}-${i}-${idx}`,
              title: newsItem.title,
              description: newsItem.description,
              image: newsItem.image || "",
              source: newsItem.source || "DuckDuckGo",
              timestamp: "now",
              category: interest,
              url: newsItem.url || "",
            })
          }
        })
      }

      // Get gif
      const gifResult = await searchGifs(interest, pageNum)
      if (gifResult?.results && Array.isArray(gifResult.results) && gifResult.results.length > 0) {
        const gif = gifResult.results[Math.floor(Math.random() * gifResult.results.length)]
        posts.push({
          id: `gif-${pageNum}-${i}`,
          title: `${interest} - ${gif.title}`,
          description: "Trending GIF",
          gif: gif.url,
          source: "Giphy",
          timestamp: "now",
          category: interest,
        })
      }
    }

    return posts
  } catch (error) {
    console.error("Error generating posts:", error)
    return []
  }
}
