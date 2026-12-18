"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Compass, CheckCircle2, Circle, Clock, Sparkles, BookOpen, ArrowRight, Check } from "lucide-react";
import { apiRequest } from "@/lib/api";

export default function RoadmapPage() {
  const [roadmaps, setRoadmaps] = useState<any[]>([]);
  const [milestones, setMilestones] = useState<any[]>([
    {
      id: "ms-1",
      phase: "Phase 1",
      title: "Mathematical Foundations & Python for Machine Learning",
      description: "Linear Algebra, Vector Calculus, Matrix Factorizations, NumPy and Pandas fundamentals.",
      hours: 12,
      status: "completed",
      skills: ["Linear Algebra", "Python", "NumPy"],
      resources: [
        { title: "CS401 Intro to AI (University Catalog)", type: "course", source: "Institutional" },
        { title: "3Blue1Brown Linear Algebra Series", type: "video", source: "Online" },
      ],
    },
    {
      id: "ms-2",
      phase: "Phase 2",
      title: "Supervised & Unsupervised Machine Learning",
      description: "Regression models, Decision Trees, Support Vector Machines, Ensemble Methods, and Validation Metrics.",
      hours: 16,
      status: "in_progress",
      skills: ["Scikit-Learn", "Model Evaluation", "Cross-Validation"],
      resources: [
        { title: "Hands-On Machine Learning Book", type: "book", source: "Book" },
        { title: "Kaggle Tabular Playground", type: "practice", source: "Online" },
      ],
    },
    {
      id: "ms-3",
      phase: "Phase 3",
      title: "Deep Learning, Convolutional Networks & PyTorch",
      description: "Building deep neural network architectures, image classification, backpropagation, and PyTorch tensors.",
      hours: 20,
      status: "pending",
      skills: ["PyTorch", "Deep Learning", "Computer Vision"],
      resources: [
        { title: "CS402 Deep Learning Course", type: "course", source: "Institutional" },
        { title: "Official PyTorch Tutorials", type: "tutorial", source: "Online" },
      ],
    },
  ]);

  useEffect(() => {
    async function loadRoadmap() {
      try {
        const res = await apiRequest("/roadmaps/me");
        if (Array.isArray(res) && res.length > 0) {
          setRoadmaps(res);
          if (res[0].milestones && res[0].milestones.length > 0) {
            setMilestones(res[0].milestones.map((m: any, i: number) => ({
              id: m.id || `ms-${i+1}`,
              phase: `Phase ${i+1}`,
              title: m.title,
              description: m.description || "Coursework and project implementation.",
              hours: m.estimated_hours || 15,
              status: m.status || (i === 0 ? "completed" : i === 1 ? "in_progress" : "pending"),
              skills: m.skills || ["AI/ML", "Python"],
              resources: m.resources || [{ title: "University Coursework", type: "course", source: "Institutional" }],
            })));
          }
        }
      } catch (e) {}
    }
    loadRoadmap();
  }, []);

  const toggleStatus = (id: string) => {
    setMilestones((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const nextStatus = m.status === "completed" ? "in_progress" : m.status === "in_progress" ? "pending" : "completed";
          return { ...m, status: nextStatus };
        }
        return m;
      })
    );
  };

  const completedCount = milestones.filter((m) => m.status === "completed").length;
  const progressPercent = Math.round((completedCount / milestones.length) * 100);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-purple-50 border border-purple-200 px-3 py-1 text-xs font-bold text-purple-700 mb-2">
            <Compass className="h-3.5 w-3.5" /> Study & Research Agent Output
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl flex items-center gap-2">
            Academic & Career Roadmap
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Personalized learning path with prerequisite validation and curated university & external resources.
          </p>
        </div>

        <Link
          href="/chat"
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-blue-700 transition shrink-0"
        >
          <Sparkles className="h-4 w-4" /> Synthesize New Roadmap
        </Link>
      </div>

      {/* Progress Bar */}
      <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Overall Progress</span>
          <span className="text-sm font-bold text-purple-700">{progressPercent}% Completed ({completedCount}/{milestones.length} Milestones)</span>
        </div>
        <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-600 to-purple-600 rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Milestones Timeline */}
      <div className="space-y-6">
        {milestones.map((m, idx) => (
          <div
            key={m.id || idx}
            className={`rounded-3xl border p-6 transition shadow-sm ${
              m.status === "completed"
                ? "border-emerald-200 bg-emerald-50/20"
                : m.status === "in_progress"
                ? "border-blue-300 bg-blue-50/30 ring-2 ring-blue-100"
                : "border-slate-200 bg-white"
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <button
                  type="button"
                  onClick={() => toggleStatus(m.id)}
                  title="Click to toggle status"
                  className="mt-1 shrink-0 transition transform hover:scale-110"
                >
                  {m.status === "completed" ? (
                    <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                  ) : m.status === "in_progress" ? (
                    <Clock className="h-6 w-6 text-blue-600" />
                  ) : (
                    <Circle className="h-6 w-6 text-slate-300" />
                  )}
                </button>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-purple-700">
                      {m.phase}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        m.status === "completed"
                          ? "bg-emerald-100 text-emerald-700"
                          : m.status === "in_progress"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {m.status === "completed" ? "Completed" : m.status === "in_progress" ? "In Progress" : "Planned"}
                    </span>
                  </div>

                  <h3 className="mt-1 text-lg font-bold text-slate-900">{m.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{m.description}</p>

                  {/* Skills badges */}
                  {m.skills && m.skills.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {m.skills.map((s: string, sIdx: number) => (
                        <span key={sIdx} className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Resources */}
                  {m.resources && m.resources.length > 0 && (
                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Recommended Study Material</div>
                      <div className="flex flex-wrap gap-2">
                        {m.resources.map((r: any, rIdx: number) => (
                          <span key={rIdx} className="rounded-xl border border-slate-200 bg-white px-3 py-1 text-xs text-slate-700 shadow-xs flex items-center gap-1.5">
                            <BookOpen className="h-3.5 w-3.5 text-blue-600" />
                            {r.title} <span className="text-slate-400">({r.source || r.source_type})</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="sm:text-right shrink-0">
                <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700 inline-block">
                  ~{m.hours} Hours
                </span>
                <button
                  type="button"
                  onClick={() => toggleStatus(m.id)}
                  className="block mt-3 text-xs text-blue-600 font-semibold hover:underline"
                >
                  Change Status ↻
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
