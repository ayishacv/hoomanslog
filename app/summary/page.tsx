import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { WeeklyStats } from "@/components/weekly-stats"
import { SummaryCard } from "@/components/summary-card"
import { PastSummaries } from "@/components/past-summaries"

export default async function SummaryPage() {
  const supabase = await createClient()

  // Check authentication
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) {
    redirect("/auth/login")
  }

  // Get user profile to check admin status
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

  // Get current week dates
  const now = new Date()
  const weekStart = new Date(now.setDate(now.getDate() - now.getDay() + 1))
  weekStart.setHours(0, 0, 0, 0)
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekEnd.getDate() + 6)
  weekEnd.setHours(23, 59, 59, 999)

  // Fetch weekly stats
  const { data: updates } = await supabase
    .from("updates")
    .select(`
      id,
              created_by,
      project_id,
      projects(name)
    `)
    .gte("created_at", weekStart.toISOString())
    .lte("created_at", weekEnd.toISOString())

  const { data: reactions } = await supabase
    .from("reactions")
    .select("id")
    .gte("created_at", weekStart.toISOString())
    .lte("created_at", weekEnd.toISOString())

  // Calculate stats
  const totalUpdates = updates?.length || 0
  const activeMembers = new Set(updates?.map((u) => u.created_by)).size
  const totalReactions = reactions?.length || 0

  // Find top project
  const projectCounts =
    updates?.reduce(
      (acc, update) => {
        if (update.projects?.name) {
          acc[update.projects.name] = (acc[update.projects.name] || 0) + 1
        }
        return acc
      },
      {} as Record<string, number>,
    ) || {}

  const topProject = Object.entries(projectCounts).sort(([, a], [, b]) => b - a)[0]?.[0] || "None"

  const stats = {
    totalUpdates,
    activeMembers,
    totalReactions,
    topProject,
  }

  // Get current week summary
  const { data: currentSummary } = await supabase
    .from("summaries")
    .select(`
      id,
      week_start,
      week_end,
      content,
      created_at,
      profiles(name)
    `)
    .eq("week_start", weekStart.toISOString().split("T")[0])
    .single()

  // Get past summaries
  const { data: pastSummaries } = await supabase
    .from("summaries")
    .select(`
      id,
      week_start,
      week_end,
      content,
      created_at,
      profiles(name)
    `)
    .neq("week_start", weekStart.toISOString().split("T")[0])
    .order("week_start", { ascending: false })
    .limit(10)

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Weekly Summary</h1>
        <p className="text-muted-foreground">AI-powered insights and team activity overview</p>
      </div>

      <WeeklyStats stats={stats} />

      <SummaryCard
        currentSummary={currentSummary}
        isAdmin={profile?.role === "admin"}
      />

      {pastSummaries && pastSummaries.length > 0 && <PastSummaries summaries={pastSummaries} />}
    </div>
  )
}
