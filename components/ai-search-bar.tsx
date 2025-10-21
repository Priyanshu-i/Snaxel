"use client"

import { useState } from "react"
import { Search, Loader2 } from "lucide-react"
import { generateSearchQueries } from "@/lib/gemini-client"

interface AISearchBarProps {
  interests: string[]
  onSearch: (query: string) => void
}

export function AISearchBar({ interests, onSearch }: AISearchBarProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)

  const handleInputChange = async (value: string) => {
    setSearchTerm(value)

    if (value.length > 2) {
      setLoading(true)
      try {
        const queries = await generateSearchQueries(interests, value)
        setSuggestions(queries)
        setShowSuggestions(true)
      } catch (error) {
        console.error("Error generating suggestions:", error)
      } finally {
        setLoading(false)
      }
    } else {
      setSuggestions([])
      setShowSuggestions(false)
    }
  }

  const handleSearch = (query: string) => {
    onSearch(query)
    setSearchTerm("")
    setSuggestions([])
    setShowSuggestions(false)
  }

  return (
    <div className="relative w-full">
      <div className="relative">
        <Search className="absolute left-3 top-3 text-muted-foreground" size={20} />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => searchTerm.length > 2 && setShowSuggestions(true)}
          placeholder="Search with AI..."
          className="w-full pl-10 pr-4 py-2 bg-muted rounded-full text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        />
        {loading && <Loader2 className="absolute right-3 top-3 text-primary animate-spin" size={20} />}
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-lg shadow-lg z-50">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => handleSearch(suggestion)}
              className="w-full text-left px-4 py-3 hover:bg-muted transition-colors border-b border-border last:border-b-0"
            >
              <p className="text-sm text-foreground">{suggestion}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
