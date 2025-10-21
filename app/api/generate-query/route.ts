import { type NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"

export async function POST(request: NextRequest) {
  try {
    const { interests, topic } = await request.json()

    if (!interests || !topic) {
      return NextResponse.json({ error: "Interests and topic required" }, { status: 400 })
    }

    const { text } = await generateText({
      model: "google/gemini-2.0-flash",
      prompt: `You are a news search query optimizer. Given a user's interests and a topic they want to explore, generate 3 specific, relevant search queries that will return high-quality news articles.

User Interests: ${interests.join(", ")}
Topic: ${topic}

Generate 3 search queries (one per line) that are:
1. Specific and relevant to the topic
2. Aligned with the user's interests
3. Likely to return quality news results

Return only the queries, one per line, without numbering or additional text.`,
    })

    const queries = text
      .split("\n")
      .filter((q) => q.trim().length > 0)
      .slice(0, 3)

    return NextResponse.json({ queries })
  } catch (error) {
    console.error("Query generation error:", error)
    return NextResponse.json({ error: "Failed to generate queries" }, { status: 500 })
  }
}
