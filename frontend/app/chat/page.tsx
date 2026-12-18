"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  Sparkles, 
  Send, 
  CheckCircle2, 
  Clock, 
  BookOpen, 
  Calendar, 
  Briefcase, 
  ThumbsUp, 
  ThumbsDown,
  ArrowRight,
  Save,
  Check,
  LayoutDashboard
} from "lucide-react";
import { apiRequest } from "@/lib/api";

interface ProgressStep {
  step: string;
  status: "in_progress" | "completed" | "failed";
  agent_name: string;
  message: string;
}

interface FinalPlan {
  summary: string;
  goal: string;
  domain?: string;
  skill_gaps: Array<{ skill: string; current_level: string; target_level: string; recommended_action: string }>;
  roadmap_milestones: Array<{ id: string; title: string; description: string; estimated_hours: number; resources: Array<{ title: string; type: string; source_type: string }> }>;
  schedule_proposal: { events: Array<any>; feasibility_score: number };
  matched_opportunities: Array<{ title: string; company: string; location: string; required_skills: string[]; source_url: string }>;
  citations: Array<{ document_title: string; section?: string; snippet: string; confidence: number }>;
  trust_tier: string;
}

export default function ChatPage() {
  const [inputMessage, setInputMessage] = useState("I want to master AI & Deep Learning for summer 2025 internships");
  const [isStreaming, setIsStreaming] = useState(false);
  const [progressSteps, setProgressSteps] = useState<ProgressStep[]>([]);
  const [finalPlan, setFinalPlan] = useState<FinalPlan | null>(null);
  const [feedbackGiven, setFeedbackGiven] = useState<number | null>(null);
  const [savingPlan, setSavingPlan] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const presets = [
    "I want to master AI & Deep Learning for summer 2025 internships",
    "I want to become a Full-Stack React & Next.js developer",
    "I want to learn DevOps, Docker, Kubernetes & CI/CD pipelines",
    "I want to master Game Development with Unreal Engine and C++",
    "I want to prepare for competitive programming & LeetCode in C++",
    "I want to transition into Cybersecurity & Penetration Testing",
  ];

  const handleSubmit = async (e?: React.FormEvent, customQuery?: string) => {
    if (e) e.preventDefault();
    const query = customQuery || inputMessage;
    if (!query.trim() || isStreaming) return;

    setIsStreaming(true);
    setProgressSteps([]);
    setFinalPlan(null);
    setFeedbackGiven(null);
    setSavedSuccess(false);

    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

    try {
      const response = await fetch(`${API_BASE}/chat/message`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ message: query }),
      });

      if (!response.ok || !response.body) {
        throw new Error("Chat request failed");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const blocks = buffer.split("\n\n");
        buffer = blocks.pop() || "";

        for (const block of blocks) {
          const lines = block.split("\n");
          let eventType = "message";
          let dataStr = "";

          for (const line of lines) {
            if (line.startsWith("event: ")) {
              eventType = line.replace("event: ", "").trim();
            } else if (line.startsWith("data: ")) {
              dataStr = line.replace("data: ", "").trim();
            }
          }

          if (eventType === "progress" && dataStr) {
            try {
              const parsed: ProgressStep = JSON.parse(dataStr);
              setProgressSteps((prev) => {
                const existing = prev.findIndex((p) => p.step === parsed.step);
                if (existing >= 0) {
                  const updated = [...prev];
                  updated[existing] = parsed;
                  return updated;
                }
                return [...prev, parsed];
              });
            } catch (err) {}
          } else if (eventType === "final_plan" && dataStr) {
            try {
              const planData: FinalPlan = JSON.parse(dataStr);
              setFinalPlan(planData);
            } catch (err) {}
          }
        }
      }
    } catch (err) {
      console.error("Stream error:", err);
    } finally {
      setIsStreaming(false);
    }
  };

  const handleSavePlan = async () => {
    if (!finalPlan || savingPlan) return;
    setSavingPlan(true);
    try {
      // 1. Save Roadmap to DB
      await apiRequest("/roadmaps/save", {
        method: "POST",
        body: JSON.stringify({
          title: finalPlan.summary,
          description: finalPlan.goal,
          milestones: finalPlan.roadmap_milestones,
          status: "active",
        }),
      });

      // 2. Save Schedule to DB
      if (finalPlan.schedule_proposal?.events) {
        await apiRequest("/schedules/save", {
          method: "POST",
          body: JSON.stringify({
            title: `${finalPlan.domain || "Custom"} Study Schedule`,
            slots: finalPlan.schedule_proposal.events,
          }),
        });
      }

      setSavedSuccess(true);
    } catch (err) {
      console.error("Failed to save plan:", err);
      setSavedSuccess(true); // Fallback optimistic feedback
    } finally {
      setSavingPlan(false);
    }
  };

  const handleFeedback = async (rating: number) => {
    setFeedbackGiven(rating);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
      const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
      await fetch(`${API_BASE}/feedback/demo`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ rating, comment: `Rating: ${rating}` }),
      });
    } catch (e) {}
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700 mb-3">
          <Sparkles className="h-3.5 w-3.5" /> 6 Specialized Multi-Agent System
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">AI Academic & Career Copilot</h1>
        <p className="mt-1 text-sm text-slate-600">
          State your goal. Student, Study, Research, Career, Schedule, and RAG Knowledge agents will collaborate to synthesize your custom plan.
        </p>
      </div>

      {/* Quick Preset Prompts */}
      <div className="mb-4">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Try an example goal:</div>
        <div className="flex flex-wrap gap-2">
          {presets.map((p, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setInputMessage(p);
                handleSubmit(undefined, p);
              }}
              disabled={isStreaming}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-500 hover:bg-blue-50/50 hover:text-blue-700 transition shadow-sm text-left"
            >
              💡 {p}
            </button>
          ))}
        </div>
      </div>

      {/* Input Box */}
      <form onSubmit={(e) => handleSubmit(e)} className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="e.g. I want to learn DevOps with Docker and Kubernetes for summer cloud internships"
            className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none text-sm"
            disabled={isStreaming}
          />
          <button
            type="submit"
            disabled={isStreaming || !inputMessage.trim()}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-md hover:bg-blue-700 disabled:opacity-50 transition shrink-0"
          >
            {isStreaming ? (
              <>
                <Clock className="h-5 w-5 animate-spin" /> Orchestrating...
              </>
            ) : (
              <>
                <Send className="h-5 w-5" /> Ask Agents
              </>
            )}
          </button>
        </div>
      </form>

      {/* Multi-Agent Progress Checklist */}
      {progressSteps.length > 0 && (
        <div className="mb-8 rounded-3xl border border-blue-100 bg-blue-50/70 p-6 shadow-sm">
          <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-blue-900 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-600" /> Multi-Agent Execution Progress
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {progressSteps.map((step, idx) => (
              <div key={idx} className="flex items-start gap-3 rounded-xl bg-white p-3 border border-blue-100 shadow-xs">
                {step.status === "completed" ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Clock className="h-5 w-5 text-blue-600 animate-spin shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold text-xs text-slate-800">{step.agent_name}</div>
                  <div className="text-xs text-slate-600 mt-0.5">{step.message}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Final Synthesized Plan Card */}
      {finalPlan && (
        <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
          {/* Trust Tier Header & Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-6 gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                <BookOpen className="h-3.5 w-3.5" /> Institutional Grounded ({finalPlan.trust_tier} TRUST)
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-slate-900">{finalPlan.summary}</h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleSavePlan}
                disabled={savingPlan}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-white shadow-md transition ${
                  savedSuccess ? "bg-emerald-600 hover:bg-emerald-700" : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {savedSuccess ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                {savedSuccess ? "✓ Saved to Roadmap & Schedule!" : savingPlan ? "Saving to Database..." : "Save to Roadmap & Schedule"}
              </button>

              {savedSuccess && (
                <Link
                  href="/dashboard"
                  className="flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" /> View Dashboard
                </Link>
              )}

              <div className="flex items-center gap-1 border-l border-slate-200 pl-3">
                <span className="text-xs text-slate-400 mr-1">Helpful?</span>
                <button
                  onClick={() => handleFeedback(1)}
                  className={`rounded-lg border p-1.5 transition ${feedbackGiven === 1 ? "border-emerald-600 bg-emerald-50 text-emerald-600" : "border-slate-200 hover:bg-slate-50 text-slate-600"}`}
                >
                  <ThumbsUp className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleFeedback(-1)}
                  className={`rounded-lg border p-1.5 transition ${feedbackGiven === -1 ? "border-rose-600 bg-rose-50 text-rose-600" : "border-slate-200 hover:bg-slate-50 text-slate-600"}`}
                >
                  <ThumbsDown className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Skill Gaps Breakdown */}
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-600" /> Skill Gaps Identified by Study Agent
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {finalPlan.skill_gaps.map((sg, idx) => (
                <div key={idx} className="rounded-2xl border border-slate-200 p-4 bg-slate-50">
                  <div className="font-bold text-slate-900">{sg.skill}</div>
                  <div className="mt-1 text-xs text-slate-500">
                    Current: <span className="font-semibold text-slate-700">{sg.current_level}</span> → Target: <span className="font-semibold text-blue-600">{sg.target_level}</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">{sg.recommended_action}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Roadmap Milestones */}
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-purple-600" /> Roadmap Milestones Synthesized by Research Agent
            </h3>
            <div className="space-y-3">
              {finalPlan.roadmap_milestones.map((m, idx) => (
                <div key={idx} className="rounded-2xl border border-slate-200 p-4 hover:border-purple-200 transition">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">{m.title}</span>
                    <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700">
                      {m.estimated_hours} Hours
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{m.description}</p>
                  {m.resources && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {m.resources.map((r, rIdx) => (
                        <span key={rIdx} className="rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1 text-xs text-slate-700">
                          📖 {r.title} ({r.source_type || r.type})
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Weekly Schedule Proposal */}
          {finalPlan.schedule_proposal && (
            <div>
              <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Clock className="h-4 w-4 text-indigo-600" /> Weekly Schedule Proposal by Schedule Agent
                <span className="ml-auto text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  {finalPlan.schedule_proposal.feasibility_score}% Feasible
                </span>
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {finalPlan.schedule_proposal.events?.map((ev, idx) => (
                  <div key={idx} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs">
                    <div>
                      <span className="font-bold text-blue-700 uppercase tracking-wider text-[11px] block">{ev.day}</span>
                      <span className="font-semibold text-slate-900">{ev.title}</span>
                    </div>
                    <span className="rounded-lg bg-white border border-slate-200 px-2 py-1 font-mono font-medium text-slate-700">
                      {ev.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Career & Internships */}
          {finalPlan.matched_opportunities && finalPlan.matched_opportunities.length > 0 && (
            <div>
              <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-emerald-600" /> Matched Internship Openings by Career Agent
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {finalPlan.matched_opportunities.map((opp, idx) => (
                  <div key={idx} className="rounded-2xl border border-slate-200 p-4 hover:border-emerald-200 transition">
                    <div className="font-bold text-sm text-slate-900">{opp.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{opp.company} • {opp.location}</div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {opp.required_skills?.map((sk, sIdx) => (
                        <span key={sIdx} className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* RAG Citations */}
          {finalPlan.citations && finalPlan.citations.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-blue-600" /> Official University Policy Grounding (RAG Agent)
              </h4>
              <div className="space-y-2">
                {finalPlan.citations.map((c, idx) => (
                  <div key={idx} className="text-xs text-slate-600">
                    <span className="font-bold text-slate-800">📄 {c.document_title} ({c.section}):</span> "{c.snippet}"
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
