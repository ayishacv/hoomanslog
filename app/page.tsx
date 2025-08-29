import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function HomePage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-blue-900 mb-4">
          Hoomanslog
        </h1>
        <p className="text-xl text-gray-700 mb-8">
          Team updates made simple
        </p>

        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md mx-auto">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Welcome to Hoomanslog
          </h2>
          <p className="text-gray-600 mb-6">
            Keep your team connected with daily updates, project tracking, and AI-powered weekly summaries.
          </p>

          <div className="space-y-3">
            <Link href="/auth/login" className="block">
              <Button className="w-full" size="lg">
                Sign In
              </Button>
            </Link>
            <p className="text-sm text-gray-500">
              Contact your admin to get access
            </p>
          </div>
        </div>

        <div className="mt-8 text-sm text-gray-600">
          Track updates • Connect with your team • Get AI insights
        </div>
      </div>
    </div>
  )
}
