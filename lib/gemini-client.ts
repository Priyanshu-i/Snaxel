export async function generateSearchQueries(interests: string[], topic: string) {
  try {
    const response = await fetch("/api/generate-query", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ interests, topic }),
    })

    if (!response.ok) throw new Error("Failed to generate queries")

    const data = await response.json()
    return data.queries || []
  } catch (error) {
    console.error("Error generating queries:", error)
    // Fallback to simple queries
    return [topic, `${topic} news`, `latest ${topic}`]
  }
}

export async function enhanceSearchWithAI(interests: string[], searchTerm: string) {
  const queries = await generateSearchQueries(interests, searchTerm)
  return queries
}
