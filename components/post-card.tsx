"use client"

import Image from "next/image"
import { Heart, MessageCircle, Share, MoreHorizontal } from "lucide-react"

interface PostCardProps {
  title: string
  description: string
  image?: string
  gif?: string
  source: string
  timestamp: string
  category: string
}

export function PostCard({ title, description, image, gif, source, timestamp, category }: PostCardProps) {
  const media = gif || image

  return (
    <div className="border border-border bg-card rounded-2xl overflow-hidden hover:bg-card/80 transition-colors cursor-pointer group">
      {/* Media Section */}
      {media && (
        <div className="relative w-full h-64 bg-muted overflow-hidden">
          <Image
            src={media || "/placeholder.svg"}
            alt={title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              const img = e.target as HTMLImageElement
              img.src = "/news-collage.png"
            }}
          />
        </div>
      )}

      {/* Content Section */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-1 rounded-full">
                {category}
              </span>
              <span className="text-xs text-muted-foreground">{timestamp}</span>
            </div>
            <h3 className="text-lg font-bold text-foreground line-clamp-2 mb-2">{title}</h3>
          </div>
          <button className="text-muted-foreground hover:text-foreground p-1">
            <MoreHorizontal size={18} />
          </button>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{description}</p>

        <div className="flex items-center justify-between text-muted-foreground text-sm mb-3">
          <span className="text-xs">{source}</span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-3 border-t border-border/50">
          <button className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors group/btn">
            <MessageCircle size={16} className="group-hover/btn:bg-primary/10 rounded-full p-2 w-8 h-8" />
            <span className="text-xs">42</span>
          </button>
          <button className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors group/btn">
            <Share size={16} className="group-hover/btn:bg-primary/10 rounded-full p-2 w-8 h-8" />
            <span className="text-xs">128</span>
          </button>
          <button className="flex items-center gap-2 text-muted-foreground hover:text-destructive transition-colors group/btn">
            <Heart size={16} className="group-hover/btn:bg-destructive/10 rounded-full p-2 w-8 h-8" />
            <span className="text-xs">256</span>
          </button>
        </div>
      </div>
    </div>
  )
}
