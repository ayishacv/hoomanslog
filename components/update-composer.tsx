"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Send } from "lucide-react"

interface Project {
  id: string
  name: string
  color: string
}

interface UpdateComposerProps {
  user: any
  projects: Project[]
  onUpdatePosted: () => void
}

export function UpdateComposer({ user, projects, onUpdatePosted }: UpdateComposerProps) {
  const [content, setContent] = useState("")
  const [selectedProject, setSelectedProject] = useState<string>("none")
  const [isPosting, setIsPosting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return

    setIsPosting(true)
    const supabase = createClient()

    try {
      const { error } = await supabase.from("updates").insert({
        content: content.trim(),
        created_by: user.id,
        project_id: selectedProject === "none" ? null : selectedProject,
      })

      if (error) throw error

      setContent("")
      setSelectedProject("none")
      onUpdatePosted()
    } catch (error) {
      console.error("Error posting update:", error)
    } finally {
      setIsPosting(false)
    }
  }

  return (
    <Card className="bg-card border-border">
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-start gap-4">
            <Avatar className="w-10 h-10">
              <AvatarImage src={user.user_metadata?.avatar_url || "/placeholder.svg"} />
              <AvatarFallback className="bg-accent text-accent-foreground">
                {user.email?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-4">
              <Textarea
                placeholder="What are you working on today?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[100px] bg-input border-border text-foreground placeholder:text-muted-foreground resize-none"
              />
              <div className="flex items-center justify-between">
                <Select value={selectedProject} onValueChange={setSelectedProject}>
                  <SelectTrigger className="w-48 bg-input border-border">
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No project</SelectItem>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: project.color }} />
                          {project.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="submit"
                  disabled={!content.trim() || isPosting}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {isPosting ? (
                    "Posting..."
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Post Update
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
