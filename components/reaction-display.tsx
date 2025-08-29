"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface Reaction {
  emoji: string
  count: number
  hasUserReacted: boolean
}

interface ReactionDisplayProps {
  reactions: Reaction[]
  onReactionToggle: (emoji: string) => void
}

export function ReactionDisplay({ reactions, onReactionToggle }: ReactionDisplayProps) {
  if (reactions.length === 0) return null

  return (
    <div className="flex flex-wrap gap-1">
      {reactions.map((reaction) => (
        <Button
          key={reaction.emoji}
          variant="ghost"
          size="sm"
          className={cn(
            "h-7 px-2 text-xs hover:bg-accent/20",
            reaction.hasUserReacted && "bg-accent/10 text-accent border border-accent/20",
          )}
          onClick={() => onReactionToggle(reaction.emoji)}
        >
          <span className="mr-1">{reaction.emoji}</span>
          <span>{reaction.count}</span>
        </Button>
      ))}
    </div>
  )
}
