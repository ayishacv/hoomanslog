"use client"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, User } from "lucide-react"

interface Summary {
  id: string
  week_start: string
  week_end: string
  content: string
  created_at: string
  profiles?: {
    name: string
  }
}

interface PastSummariesProps {
  summaries: Summary[]
}

export function PastSummaries({ summaries }: PastSummariesProps) {
  const formatWeekRange = (startDate: string, endDate: string) => {
    const start = new Date(startDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    const end = new Date(endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    return `${start} - ${end}`
  }

  if (summaries.length === 0) {
    return null
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Past Summaries</CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          {summaries.map((summary) => (
            <AccordionItem key={summary.id} value={summary.id}>
              <AccordionTrigger className="text-left">
                <div className="flex flex-col items-start gap-1">
                  <span className="font-medium">Week of {formatWeekRange(summary.week_start, summary.week_end)}</span>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(summary.created_at).toLocaleDateString()}
                    </div>
                    {summary.profiles && (
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {summary.profiles.name}
                      </div>
                    )}
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="prose prose-sm max-w-none pt-4">
                  <div
                    dangerouslySetInnerHTML={{
                      __html: summary.content.replace(/\n/g, "<br>").replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>"),
                    }}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  )
}
