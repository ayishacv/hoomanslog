import { createServerClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Calendar, MessageSquare, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { notFound } from "next/navigation"

interface Props {
  params: { id: string }
}

export default async function UserProfilePage({ params }: Props) {
  const supabase = createServerClient()

  // Get user profile with their updates
  const { data: profile, error } = await supabase
    .from("profiles")
    .select(`
      id,
      display_name,
      avatar_url,
      role,
      created_at,
              updates (
          id,
          content,
          created_at,
          projects!updates_project_id_fkey (
            id,
            name,
            color
          )
        )
    `)
    .eq("id", params.id)
    .single()

  if (error || !profile) {
    notFound()
  }

  const recentUpdates = profile.updates
    ?.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 10)

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-6">
        <Button variant="ghost" asChild className="mb-4">
          <Link href="/people">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to People
          </Link>
        </Button>
      </div>

      {/* Profile Header */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex items-center gap-6">
            <Avatar className="w-24 h-24">
              <AvatarImage src={profile.avatar_url || ""} />
              <AvatarFallback className="text-2xl">{profile.display_name.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-2">{profile.display_name}</h1>
              <div className="flex items-center gap-4 text-muted-foreground">
                <Badge variant={profile.role === "admin" ? "default" : "secondary"}>{profile.role}</Badge>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Joined {new Date(profile.created_at).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-1">
                  <MessageSquare className="h-4 w-4" />
                  {profile.updates?.length || 0} updates
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Updates */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Recent Updates
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentUpdates && recentUpdates.length > 0 ? (
            <div className="space-y-4">
              {recentUpdates.map((update) => (
                <div key={update.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {update.projects && (
                        <Badge
                          variant="outline"
                          style={{
                            borderColor: update.projects.color,
                            color: update.projects.color,
                          }}
                        >
                          {update.projects.name}
                        </Badge>
                      )}
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {new Date(update.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm">{update.content}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No updates yet</p>
              <p className="text-sm">This user hasn't posted any updates</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
