import { createServerClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, MessageSquare, FolderOpen, TrendingUp } from "lucide-react"

export default async function AdminDashboard() {
  const supabase = createServerClient()

  // Get analytics data
  const { data: totalUsers } = await supabase.from("profiles").select("id", { count: "exact" })

  const { data: totalUpdates } = await supabase.from("updates").select("id", { count: "exact" })

  const { data: totalProjects } = await supabase.from("projects").select("id", { count: "exact" })

  // Get recent activity (last 7 days)
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  const { data: recentUpdates } = await supabase
    .from("updates")
    .select("id", { count: "exact" })
    .gte("created_at", sevenDaysAgo.toISOString())

  // Get most active users this week
  const { data: activeUsers } = await supabase
    .from("updates")
    .select(`
      created_by,
      profiles!inner(display_name)
    `)
    .gte("created_at", sevenDaysAgo.toISOString())

  const userActivity = activeUsers?.reduce(
    (acc, update) => {
      const userId = update.created_by
      const userName = update.profiles.display_name
      acc[userId] = { name: userName, count: (acc[userId]?.count || 0) + 1 }
      return acc
    },
    {} as Record<string, { name: string; count: number }>,
  )

  const topUsers = Object.entries(userActivity || {})
    .sort(([, a], [, b]) => b.count - a.count)
    .slice(0, 5)

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage your team and monitor platform activity</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers?.count || 0}</div>
            <p className="text-xs text-muted-foreground">Registered members</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Updates</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUpdates?.count || 0}</div>
            <p className="text-xs text-muted-foreground">All time posts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
            <FolderOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProjects?.count || 0}</div>
            <p className="text-xs text-muted-foreground">Current projects</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recentUpdates?.count || 0}</div>
            <p className="text-xs text-muted-foreground">New updates</p>
          </CardContent>
        </Card>
      </div>

      {/* Most Active Users */}
      <Card>
        <CardHeader>
          <CardTitle>Most Active Users (This Week)</CardTitle>
        </CardHeader>
        <CardContent>
          {topUsers.length > 0 ? (
            <div className="space-y-4">
              {topUsers.map(([userId, user]) => (
                <div key={userId} className="flex items-center justify-between">
                  <div className="font-medium">{user.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {user.count} update{user.count !== 1 ? "s" : ""}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No activity this week</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
