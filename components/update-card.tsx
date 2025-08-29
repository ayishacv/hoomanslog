"use client"

import { useState, useEffect } from "react"
import { formatDistanceToNow } from "date-fns"
import { createClient } from "@/lib/supabase/client"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MessageCircle, ChevronDown, ChevronUp } from "lucide-react"
import { ReactionPicker } from "@/components/reaction-picker"
import { ReactionDisplay } from "@/components/reaction-display"
import { CommentForm } from "@/components/comment-form"
import { CommentList } from "@/components/comment-list"

interface Update {
  id: string
  content: string
  created_at: string
  author: {
    id: string
    display_name: string
    avatar_url?: string
    email: string
  }
  project?: {
    id: string
    name: string
    color: string
  }
  reactions_count?: number
  comments_count?: number
}

interface UpdateCardProps {
  update: Update
  currentUser: any
}

export function UpdateCard({ update, currentUser }: UpdateCardProps) {
  const [reactions, setReactions] = useState<Array<{ emoji: string; count: number; hasUserReacted: boolean }>>([])
  const [comments, setComments] = useState<any[]>([])
  const [showComments, setShowComments] = useState(false)
  const [commentsCount, setCommentsCount] = useState(0)

  const supabase = createClient()

  const fetchReactions = async () => {
    const { data, error } = await supabase.from("reactions").select("emoji, created_by").eq("update_id", update.id)

    if (error) {
      console.error("Error fetching reactions:", error)
      return
    }

    // Group reactions by emoji
    const reactionMap = new Map<string, { count: number; hasUserReacted: boolean }>()

    data.forEach((reaction) => {
      const existing = reactionMap.get(reaction.emoji) || { count: 0, hasUserReacted: false }
      existing.count += 1
      if (reaction.created_by === currentUser?.id) {
        existing.hasUserReacted = true
      }
      reactionMap.set(reaction.emoji, existing)
    })

    const reactionsArray = Array.from(reactionMap.entries()).map(([emoji, data]) => ({
      emoji,
      count: data.count,
      hasUserReacted: data.hasUserReacted,
    }))

    setReactions(reactionsArray)
  }

  const fetchComments = async () => {
    const { data, error } = await supabase
      .from("comments")
      .select(`
        id,
        content,
        created_at,
                    author:profiles!comments_created_by_fkey(
          id,
          display_name,
          avatar_url
        )
      `)
      .eq("update_id", update.id)
      .order("created_at", { ascending: true })

    if (error) {
      console.error("Error fetching comments:", error)
      return
    }

    // Transform comments to include email
    const transformedComments = data.map((comment) => ({
      ...comment,
      author: {
        ...comment.author,
        email: `user@example.com`, // Placeholder
      },
    }))

    setComments(transformedComments)
    setCommentsCount(transformedComments.length)
  }

  useEffect(() => {
    fetchReactions()
    fetchComments()
  }, [update.id])

  const handleReactionSelect = async (emoji: string) => {
    try {
      const { error } = await supabase.from("reactions").insert({
        update_id: update.id,
        created_by: currentUser.id,
        emoji,
      })

      if (error) throw error
      fetchReactions()
    } catch (error) {
      console.error("Error adding reaction:", error)
    }
  }

  const handleReactionToggle = async (emoji: string) => {
    const reaction = reactions.find((r) => r.emoji === emoji)

    if (reaction?.hasUserReacted) {
      // Remove reaction
      try {
        const { error } = await supabase
          .from("reactions")
          .delete()
          .eq("update_id", update.id)
          .eq("created_by", currentUser.id)
          .eq("emoji", emoji)

        if (error) throw error
        fetchReactions()
      } catch (error) {
        console.error("Error removing reaction:", error)
      }
    } else {
      // Add reaction
      handleReactionSelect(emoji)
    }
  }

  const handleCommentAdded = () => {
    fetchComments()
  }

  return (
    <Card className="bg-card border-border">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <Avatar className="w-10 h-10">
            <AvatarImage src={update.author.avatar_url || "/placeholder.svg"} />
            <AvatarFallback className="bg-accent text-accent-foreground">
              {update.author.display_name?.charAt(0).toUpperCase() || update.author.email?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-2">
              <span className="font-medium text-primary">{update.author.display_name || update.author.email}</span>
              <span className="text-muted-foreground text-sm">
                {formatDistanceToNow(new Date(update.created_at), { addSuffix: true })}
              </span>
              {update.project && (
                <Badge variant="secondary" className="bg-muted text-muted-foreground">
                  <div className="w-2 h-2 rounded-full mr-1" style={{ backgroundColor: update.project.color }} />
                  {update.project.name}
                </Badge>
              )}
            </div>
            <div className="text-card-foreground whitespace-pre-wrap">{update.content}</div>

            <ReactionDisplay reactions={reactions} onReactionToggle={handleReactionToggle} />

            <div className="flex items-center gap-4 pt-2">
              <ReactionPicker onReactionSelect={handleReactionSelect} />
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-accent"
                onClick={() => setShowComments(!showComments)}
              >
                <MessageCircle className="w-4 h-4 mr-1" />
                {commentsCount}
                {showComments ? <ChevronUp className="w-3 h-3 ml-1" /> : <ChevronDown className="w-3 h-3 ml-1" />}
              </Button>
            </div>

            {showComments && (
              <div className="space-y-4 pt-4 border-t border-border">
                <CommentList comments={comments} />
                <CommentForm updateId={update.id} user={currentUser} onCommentAdded={handleCommentAdded} />
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
