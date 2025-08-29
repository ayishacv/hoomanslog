"use client"

import { formatDistanceToNow } from "date-fns"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface Comment {
  id: string
  content: string
  created_at: string
  author: {
    id: string
    display_name: string
    avatar_url?: string
    email: string
  }
}

interface CommentListProps {
  comments: Comment[]
}

export function CommentList({ comments }: CommentListProps) {
  if (comments.length === 0) return null

  return (
    <div className="space-y-3">
      {comments.map((comment) => (
        <div key={comment.id} className="flex gap-3">
          <Avatar className="w-8 h-8">
            <AvatarImage src={comment.author.avatar_url || "/placeholder.svg"} />
            <AvatarFallback className="bg-accent text-accent-foreground text-xs">
              {comment.author.display_name?.charAt(0).toUpperCase() || comment.author.email?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-primary">
                {comment.author.display_name || comment.author.email}
              </span>
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
              </span>
            </div>
            <p className="text-sm text-card-foreground">{comment.content}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
