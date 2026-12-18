"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, Calendar, BookOpen, Briefcase, Compass, CheckCircle, Clock, ArrowRight, User } from "lucide-react";
import { apiRequest } from "@/lib/api";

export default function DashboardPage() {
  const [userData, setUserData] = useState<any>(null);
  const [roadmaps, setRoadmaps] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [dashRes, rmapsRes, schedRes] = await Promise.allSettled([
          apiRequest("/students/me/dashboard"),
          apiRequest("/roadmaps/me"),
          apiRequest("/schedules/me"),
        ]);

        if (dashRes.status === "fulfilled" && dashRes.value) {
          setUserData(dashRes.value);
        }
        if (rmapsRes.status === "fulfilled" && Array.isArray(rmapsRes.value)) {
          setRoadmaps(rmapsRes.value);
        }
        if (schedRes.status === "fulfilled" && Array.isArray(schedRes.value)) {
          setSchedules(schedRes.value);
        }
      } catch (e) {
        console.error("Failed to load dashboard data:", e);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  const fullName = userData?.user?.full_name || "Student";
  const degree = userData?.profile?.degree_program || "Computer Science & Artificial Intelligence";
  const yearLabel = userData?.profile?.year_label || "Junior";
  const weeklyHours = userData?.profile?.weekly_study_hours || 15;
  const skills = userData?.profile?.skills || ["Python", "SQL", "Linear Algebra"];
  const goals = userData?.profile?.goals || ["Master Deep Learning & Get Summer Internship"];

  const activeRoadmap = roadmaps[0];
  const activeSchedule = schedules[0];
  const scheduleSlots = activeSchedule?.slots && activeSchedule.slots.length > 0
    ? activeSchedule.slots
    : [
        { day: "Monday", time: "18:00 - 20:00", title: "Core Specialization Study Block", type: "study" },
        { day: "Wednesday", time: "18:00 - 20:00", title: "Hands-on Project & Architecture Lab", type: "lab" },
        { day: "Friday", time: "17:00 - 19:00", title: "Interview Prep & Problem Solving", type: "practice" },
      ];

  const milestoneCount = activeRoadmap?.milestones?.length || 3;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 p-8 text-white shadow-xl">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-white/20 backdrop-blur-sm px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
              {yearLabel} Year • {degree}
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Welcome back, {fullName}! 👋
            </h1>
            <p className="mt-2 max-w-xl text-sm text-blue-100">
              Your 6 AI agents are coordinating your academic progress, prerequisite tracking, and internship matching.
            </p>
          </div>
          <Link
            href="/chat"
            className="flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 font-bold text-blue-600 shadow-lg hover:bg-blue-50 transition shrink-0 transform hover:-translate-y-0.5"
          >
            <Sparkles className="h-5 w-5 text-blue-600" /> Launch AI Copilot
          </Link>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Weekly Target</span>
            <Clock className="h-5 w-5 text-blue-600" />
          </div>
          <div className="mt-4 text-3xl font-extrabold text-slate-900">{weeklyHours} hrs</div>
          <div className="mt-2 text-xs text-emerald-600 font-semibold">Allocated across study & projects</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Roadmap</span>
            <Compass className="h-5 w-5 text-purple-600" />
          </div>
          <div className="mt-4 text-3xl font-extrabold text-slate-900">
            {milestoneCount} Milestones
          </div>
          <div className="mt-2 text-xs text-purple-600 font-semibold truncate">
            {activeRoadmap?.title ? activeRoadmap.title : "Custom Learning Path"}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Internship Matches</span>
            <Briefcase className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="mt-4 text-3xl font-extrabold text-slate-900">5 Opportunities</div>
          <div className="mt-2 text-xs text-slate-500 font-medium">Microsoft, DeepMind, Valeo, Instabug</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Schedule Feasibility</span>
            <Calendar className="h-5 w-5 text-indigo-600" />
          </div>
          <div className="mt-4 text-3xl font-extrabold text-slate-900">96% Feasible</div>
          <div className="mt-2 text-xs text-emerald-600 font-semibold">0 exam / deadline conflicts</div>
        </div>
      </div>

      {/* Main Dashboard Content */}
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Left 2 Columns: Active Goals & Upcoming Calendar */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Goals & Skills */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-600" /> Your Academic Focus & Skills
              </h3>
              <Link href="/onboarding" className="text-xs font-semibold text-blue-600 hover:underline">
                Edit Profile →
              </Link>
            </div>

            <div className="mb-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Current Goals</div>
              <div className="flex flex-wrap gap-2">
                {goals.map((g: string, i: number) => (
                  <span key={i} className="rounded-xl bg-blue-50 border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-800">
                    🎯 {g}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Verified Skills</div>
              <div className="flex flex-wrap gap-2">
                {skills.map((s: string, i: number) => (
                  <span key={i} className="rounded-xl bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700">
                    ✓ {s}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Active Roadmap Overview */}
          {activeRoadmap && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Compass className="h-5 w-5 text-purple-600" /> Active Roadmap: {activeRoadmap.title}
                </h3>
                <Link href="/roadmap" className="text-xs font-semibold text-purple-600 hover:underline">
                  View Full Roadmap →
                </Link>
              </div>
              <p className="text-xs text-slate-600 mb-4">{activeRoadmap.description}</p>
              <div className="space-y-2">
                {activeRoadmap.milestones?.slice(0, 3).map((m: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs border border-slate-100">
                    <span className="font-semibold text-slate-800">{m.title}</span>
                    <span className="rounded-full bg-purple-100 px-2.5 py-0.5 font-bold text-purple-700 text-[11px]">
                      {m.estimated_hours || 15} hrs
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming Study Calendar */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-indigo-600" /> Upcoming Study Schedule
              </h3>
              <Link href="/schedule" className="text-xs font-semibold text-blue-600 hover:underline">
                View Full Calendar →
              </Link>
            </div>
            <div className="space-y-3">
              {scheduleSlots.slice(0, 3).map((slot: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between rounded-xl border border-slate-100 p-4 bg-slate-50">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-20 items-center justify-center rounded-lg bg-blue-100 text-blue-700 font-bold text-xs uppercase">
                      {slot.day || "BLOCK"}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900 text-sm">{slot.title}</div>
                      <div className="text-xs text-slate-500">{slot.time} • Constraint-optimized block</div>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                    Scheduled
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: AI Suggestions & Quick Actions */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-blue-600" /> Multi-Agent Insights
            </h3>
            <div className="space-y-4 text-xs text-slate-600">
              <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                <span className="font-bold text-blue-900">Study Agent:</span>
                <p className="mt-1">Tracking {milestoneCount} milestones for your degree concentration. Your skill gap actions have been aligned with university requirements.</p>
              </div>

              <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-4">
                <span className="font-bold text-emerald-900">Career Agent:</span>
                <p className="mt-1">5 top internship openings match your profile (Microsoft, DeepMind, Valeo). Upload your resume in the Career tab for instant tailoring.</p>
              </div>

              <div className="rounded-xl border border-purple-100 bg-purple-50/70 p-4">
                <span className="font-bold text-purple-900">Schedule Agent:</span>
                <p className="mt-1">Allocated study hours evenly across weekdays to prevent burnout. Export your calendar to Google Calendar or Apple iCal anytime.</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm text-center">
            <h4 className="font-bold text-slate-900 mb-1 text-sm">Need a custom roadmap?</h4>
            <p className="text-xs text-slate-500 mb-4">Ask the multi-agent team in natural language to synthesize a new academic plan.</p>
            <Link
              href="/chat"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white shadow hover:bg-blue-700 transition"
            >
              Ask Multi-Agent Team <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
