import { createServerClient } from "@/lib/supabase/server"
import { generateText } from "ai"
import { google } from "@ai-sdk/google"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerClient()

    // Check if user is authenticated and is admin
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check if user is admin
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      return NextResponse.json(
        {
          error:
            "Gemini API key not configured. Please add GOOGLE_GENERATIVE_AI_API_KEY to your environment variables.",
        },
        { status: 500 },
      )
    }

    // Get current week's start and end dates
    const now = new Date()
    const weekStart = new Date(now.setDate(now.getDate() - now.getDay() + 1)) // Monday
    weekStart.setHours(0, 0, 0, 0)
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekEnd.getDate() + 6) // Sunday
    weekEnd.setHours(23, 59, 59, 999)

    // Check if summary already exists for this week
    const { data: existingSummary } = await supabase
      .from("summaries")
      .select("id")
      .eq("week_start", weekStart.toISOString().split("T")[0])
      .single()

    if (existingSummary) {
      return NextResponse.json({ error: "Summary already exists for this week" }, { status: 400 })
    }

    // Fetch all updates from this week with user and project info
    const { data: updates, error: updatesError } = await supabase
      .from("updates")
      .select(`
        content,
        tags,
        mood,
        created_at,
        profiles!inner(name),
        projects(name)
      `)
      .gte("created_at", weekStart.toISOString())
      .lte("created_at", weekEnd.toISOString())
      .order("created_at", { ascending: true })

    if (updatesError) {
      return NextResponse.json({ error: "Failed to fetch updates" }, { status: 500 })
    }

    if (!updates || updates.length === 0) {
      return NextResponse.json({ error: "No updates found for this week" }, { status: 400 })
    }

    // Prepare data for AI
    const updateSummaries = updates.map((update) => ({
      user: update.profiles.name,
      project: update.projects?.name || "No project",
      content: update.content,
      tags: update.tags || [],
      mood: update.mood,
      date: new Date(update.created_at).toLocaleDateString(),
    }))

    const { text } = await generateText({
      model: google("gemini-1.5-flash"),
      prompt: `You are a team productivity assistant. Generate a comprehensive weekly summary based on the following team updates from ${weekStart.toLocaleDateString()} to ${weekEnd.toLocaleDateString()}.

Team Updates:
${JSON.stringify(updateSummaries, null, 2)}

Please provide a summary that includes:
1. **Key Achievements**: Major wins and accomplishments this week
2. **Project Progress**: Updates by project with notable developments
3. **Team Sentiment**: Overall mood and energy based on the updates
4. **Blockers & Challenges**: Any issues or obstacles mentioned
5. **Focus Areas**: What the team should prioritize next week

Keep the tone professional but friendly, and make it actionable for team planning. Format the response in markdown with clear sections.`,
    })

    // Save summary to database
    const { data: summary, error: summaryError } = await supabase
      .from("summaries")
      .insert({
        week_start: weekStart.toISOString().split("T")[0],
        week_end: weekEnd.toISOString().split("T")[0],
        content: text,
        generated_by: user.id,
      })
      .select()
      .single()

    if (summaryError) {
      return NextResponse.json({ error: "Failed to save summary" }, { status: 500 })
    }

    return NextResponse.json({ summary })
  } catch (error) {
    console.error("Error generating summary:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
