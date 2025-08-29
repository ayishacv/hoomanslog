"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatDistanceToNow } from "date-fns"

interface Person {
  id: string
  display_name: string
  avatar_url?: string
  email: string
  recent_updates?: Array<{
    id: string
    content: string
    created_at: string
    project?: {
      name: string
      color: string
    }
  }>
}

interface PersonCardProps {
  person: Person
}

export function PersonCard({ person }: PersonCardProps) {
  const recentUpdate = person.recent_updates?.[0]

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <Avatar className="w-12 h-12">
            <AvatarImage src={person.avatar_url || "/placeholder.svg"} />
            <AvatarFallback className="bg-accent text-accent-foreground">
              {person.display_name?.charAt(0).toUpperCase() || person.email?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-medium text-card-foreground">{person.display_name || person.email}</h3>
            <p className="text-sm text-muted-foreground">{person.email}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {recentUpdate ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Latest update</span>
              <span>•</span>
              <span>{formatDistanceToNow(new Date(recentUpdate.created_at), { addSuffix: true })}</span>
              {recentUpdate.project && (
                <Badge variant="secondary" className="bg-muted text-muted-foreground">
                  <div className="w-2 h-2 rounded-full mr-1" style={{ backgroundColor: recentUpdate.project.color }} />
                  {recentUpdate.project.name}
                </Badge>
              )}
            </div>
            <p className="text-sm text-card-foreground line-clamp-2">{recentUpdate.content}</p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No recent updates</p>
        )}
      </CardContent>
    </Card>
  )
}
