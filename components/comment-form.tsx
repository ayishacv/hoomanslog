"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Send } from "lucide-react"

interface CommentFormProps {
  updateId: string
  user: any
  onCommentAdded: () => void
}

export function CommentForm({ updateId, user, onCommentAdded }: CommentFormProps) {
  const [content, setContent] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return

    setIsSubmitting(true)
    const supabase = createClient()

    try {
      const { error } = await supabase.from("comments").insert({
        update_id: updateId,
        created_by: user.id,
        content: content.trim(),
      })

      if (error) throw error

      setContent("")
      onCommentAdded()
    } catch (error) {
      console.error("Error adding comment:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      <Avatar className="w-8 h-8">
        <AvatarImage src={user.user_metadata?.avatar_url || "/placeholder.svg"} />
        <AvatarFallback className="bg-accent text-accent-foreground text-xs">
          {user.email?.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 space-y-2">
        <Textarea
          placeholder="Add a comment..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="min-h-[60px] bg-input border-border text-foreground placeholder:text-muted-foreground resize-none"
        />
        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            disabled={!content.trim() || isSubmitting}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isSubmitting ? (
              "Posting..."
            ) : (
              <>
                <Send className="w-3 h-3 mr-1" />
                Comment
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  )
}
