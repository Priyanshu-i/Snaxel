"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { PostCard } from "@/components/post-card"
import { Button } from "@/components/ui/button"
import { Home, Compass, Bell, Mail, Bookmark, Search, MoreHorizontal } from "lucide-react"
import Link from "next/link"
import { searchNews } from "@/lib/api-client"

interface NewsPost {
  id: string
  title: string
  description: string
  image?: string
  source: string
  timestamp: string
  category: string
}

const CATEGORIES = ["Business", "Technology", "Science", "Sports", "Entertainment", "Health", "Politics", "Travel"]

export default function ExplorePage() {
  const [posts, setPosts] = useState<NewsPost[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState("Technology")
  const router = useRouter()

  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true)
      try {
        const result = await searchNews(selectedCategory)
        if (result?.results && Array.isArray(result.results)) {
          const newsPosts: NewsPost[] = result.results
            .filter((item: any) => item.title && item.description)
            .map((item: any, idx: number) => ({
              id: `${selectedCategory}-${idx}-${Date.now()}`,
              title: item.title,
              description: item.description,
              image: item.image || "",
              source: item.source || "DuckDuckGo News",
              timestamp: "now",
              category: selectedCategory,
            }))
          setPosts(
            newsPosts.length > 0
              ? newsPosts
              : [
                  {
                    id: "1",
                    title: `Latest ${selectedCategory} News`,
                    description: "Stay updated with the latest news in this category.",
                    source: "Snaxel News",
                    timestamp: "now",
                    category: selectedCategory,
                  },
                ],
          )
        }
      } catch (error) {
        console.error("Error fetching news:", error)
        setPosts([
          {
            id: "1",
            title: `Latest ${selectedCategory} News`,
            description: "Stay updated with the latest news in this category.",
            source: "Snaxel News",
            timestamp: "now",
            category: selectedCategory,
          },
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchNews()
  }, [selectedCategory])

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card hidden lg:flex flex-col p-4 overflow-y-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-primary">Snaxel</h1>
        </div>

        <nav className="space-y-4 flex-1">
          <Link
            href="/feed"
            className="flex items-center gap-4 p-3 rounded-full hover:bg-muted transition-colors text-muted-foreground"
          >
            <Home size={24} />
            <span>Home</span>
          </Link>
          <Link
            href="/explore"
            className="flex items-center gap-4 p-3 rounded-full hover:bg-muted transition-colors text-foreground font-semibold"
          >
            <Compass size={24} />
            <span>Explore</span>
          </Link>
          <button className="w-full flex items-center gap-4 p-3 rounded-full hover:bg-muted transition-colors text-muted-foreground">
            <Bell size={24} />
            <span>Notifications</span>
          </button>
          <button className="w-full flex items-center gap-4 p-3 rounded-full hover:bg-muted transition-colors text-muted-foreground">
            <Mail size={24} />
            <span>Messages</span>
          </button>
          <button className="w-full flex items-center gap-4 p-3 rounded-full hover:bg-muted transition-colors text-muted-foreground">
            <Bookmark size={24} />
            <span>Bookmarks</span>
          </button>
        </nav>

        <div className="space-y-4 pt-4 border-t border-border">
          <Button className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-full text-lg">
            Post
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 border-r border-border max-w-2xl mx-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur-sm px-4 py-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground">Explore</h2>
            <button className="p-2 hover:bg-muted rounded-full transition-colors">
              <MoreHorizontal size={20} className="text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Category Filter */}
        <div className="border-b border-border bg-background/50 px-4 py-3 overflow-x-auto">
          <div className="flex gap-2">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === category
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* News Posts */}
        <div className="divide-y divide-border">
          {loading ? (
            <div className="flex items-center justify-center h-96">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading news...</p>
              </div>
            </div>
          ) : (
            posts.map((post) => (
              <div key={post.id} className="p-4 hover:bg-muted/30 transition-colors cursor-pointer">
                <PostCard {...post} />
              </div>
            ))
          )}
        </div>
      </main>

      {/* Right Sidebar */}
      <aside className="w-80 border-l border-border bg-card hidden xl:flex flex-col p-4 overflow-y-auto">
        <div className="relative mb-6">
          <Search className="absolute left-3 top-3 text-muted-foreground" size={20} />
          <input
            type="text"
            placeholder="Search Snaxel"
            className="w-full pl-10 pr-4 py-2 bg-muted rounded-full text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-4">
          <div className="bg-muted rounded-2xl p-4">
            <h3 className="text-xl font-bold text-foreground mb-4">News Categories</h3>
            {CATEGORIES.map((category, i) => (
              <button
                key={i}
                onClick={() => setSelectedCategory(category)}
                className={`w-full text-left py-3 hover:bg-muted/50 rounded px-2 cursor-pointer transition-colors ${
                  selectedCategory === category ? "bg-primary/10" : ""
                }`}
              >
                <p className={`font-bold ${selectedCategory === category ? "text-primary" : "text-foreground"}`}>
                  {category}
                </p>
                <p className="text-xs text-muted-foreground">Latest updates</p>
              </button>
            ))}
          </div>
        </div>
      </aside>
    </div>
  )
}
