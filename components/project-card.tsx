"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { formatDistanceToNow } from "date-fns"

interface Project {
  id: string
  name: string
  description?: string
  color: string
  created_by: string
  recent_updates?: Array<{
    id: string
    content: string
    created_at: string
    author: {
      display_name: string
      avatar_url?: string
      email: string
    }
  }>
  updates_count?: number
}

interface ProjectCardProps {
  project: Project
}

export function ProjectCard({ project }: ProjectCardProps) {
  const recentUpdate = project.recent_updates?.[0]

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: project.color }} />
          <div className="flex-1">
            <h3 className="font-medium text-card-foreground">{project.name}</h3>
            {project.description && <p className="text-sm text-muted-foreground">{project.description}</p>}
          </div>
          <Badge variant="secondary" className="bg-muted text-muted-foreground">
            {project.updates_count || 0} updates
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {recentUpdate ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Latest update</span>
              <span>•</span>
              <span>{formatDistanceToNow(new Date(recentUpdate.created_at), { addSuffix: true })}</span>
            </div>
            <div className="flex items-start gap-3">
              <Avatar className="w-6 h-6">
                <AvatarImage src={recentUpdate.author.avatar_url || "/placeholder.svg"} />
                <AvatarFallback className="bg-accent text-accent-foreground text-xs">
                  {recentUpdate.author.display_name?.charAt(0).toUpperCase() ||
                    recentUpdate.author.email?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="text-sm font-medium text-primary">
                  {recentUpdate.author.display_name || recentUpdate.author.email}
                </p>
                <p className="text-sm text-card-foreground line-clamp-2">{recentUpdate.content}</p>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No updates yet</p>
        )}
      </CardContent>
    </Card>
  )
}
