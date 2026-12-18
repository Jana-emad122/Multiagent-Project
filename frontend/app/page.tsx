import Link from "next/link";
import { Sparkles, Compass, Calendar, Briefcase, BookOpen, ShieldCheck, ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
      {/* Hero Section */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-xs font-semibold text-blue-700">
          <Sparkles className="h-4 w-4" /> Powered by 6 Autonomous Specialized Agents
        </div>
        <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
          Your Autonomous Academic & <br className="hidden sm:inline" />
          <span className="text-blue-600">Career Copilot</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
          State your goal in natural language. Our LangGraph multi-agent system decomposes your request, verifies prerequisite policies with RAG, packs realistic schedules, and delivers tailored career matches.
        </p>

        <div className="mt-10 flex items-center justify-center gap-4">
          <Link
            href="/chat"
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-blue-500/25 hover:bg-blue-700 transition"
          >
            Launch Multi-Agent Chat <ArrowRight className="h-5 w-5" />
          </Link>
          <Link
            href="/onboarding"
            className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-base font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition"
          >
            Start Onboarding
          </Link>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="mt-24 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <Sparkles className="h-6 w-6" />
          </div>
          <h3 className="mt-6 text-lg font-bold text-slate-900">Multi-Agent Orchestrator</h3>
          <p className="mt-2 text-sm text-slate-600">
            Coordinates Study, Schedule, Career, Research, and Student agents with LangGraph state machine and conflict resolution.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
            <BookOpen className="h-6 w-6" />
          </div>
          <h3 className="mt-6 text-lg font-bold text-slate-900">Institutional RAG Engine</h3>
          <p className="mt-2 text-sm text-slate-600">
            Embeds and retrieves official university regulations and prerequisite rules with strict citations and trust-tier badges.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
            <Calendar className="h-6 w-6" />
          </div>
          <h3 className="mt-6 text-lg font-bold text-slate-900">Deterministic Schedule Packer</h3>
          <p className="mt-2 text-sm text-slate-600">
            Allocates milestone study hours into calendar slots without LLM hallucination and exports directly to .ics format.
          </p>
        </div>
      </div>
    </div>
  );
}
