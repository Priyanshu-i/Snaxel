"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { db, auth } from "@/lib/firebase"
import { doc, setDoc } from "firebase/firestore"

const INTERESTS = [
  "Technology",
  "Science",
  "Business",
  "Sports",
  "Entertainment",
  "Health",
  "Politics",
  "Travel",
  "Food",
  "Fashion",
  "Gaming",
  "Music",
  "Art",
  "Education",
  "Finance",
  "Environment",
  "AI",
  "Startups",
  "Movies",
  "Books",
]

export default function InterestsPage() {
  const [selectedInterests, setSelectedInterests] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) => (prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]))
  }

  const handleContinue = async () => {
    if (selectedInterests.length === 0) {
      alert("Please select at least one interest")
      return
    }

    setLoading(true)
    try {
      const user = auth.currentUser
      if (user) {
        await setDoc(
          doc(db, "users", user.uid),
          {
            interests: selectedInterests,
            createdAt: new Date(),
            email: user.email,
          },
          { merge: true },
        )
      } else {
        // Store in localStorage for guest users
        localStorage.setItem("snaxel_interests", JSON.stringify(selectedInterests))
      }
      router.push("/feed")
    } catch (error) {
      console.error("Error saving interests:", error)
      alert("Failed to save interests")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-2">Customize Your Feed</h1>
          <p className="text-muted-foreground text-lg">Select topics you're interested in</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
          {INTERESTS.map((interest) => (
            <button
              key={interest}
              onClick={() => toggleInterest(interest)}
              className={`p-4 rounded-lg font-semibold transition-all border ${
                selectedInterests.includes(interest)
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-foreground border-border hover:border-primary/50"
              }`}
            >
              {interest}
            </button>
          ))}
        </div>

        <div className="flex gap-4 justify-center">
          <Button onClick={() => router.back()} variant="outline" className="px-8 h-12">
            Back
          </Button>
          <Button
            onClick={handleContinue}
            disabled={loading || selectedInterests.length === 0}
            className="px-8 h-12 bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {loading ? "Saving..." : "Continue to Feed"}
          </Button>
        </div>
      </div>
    </div>
  )
}
