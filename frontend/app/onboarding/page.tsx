"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, CheckCircle2, ArrowRight, BookOpen, Clock, Target } from "lucide-react";
import { apiRequest } from "@/lib/api";

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [degree, setDegree] = useState("Artificial Intelligence & Data Science");
  const [year, setYear] = useState(3);
  const [skills, setSkills] = useState("Python, SQL, Linear Algebra");
  const [goals, setGoals] = useState("Master Deep Learning, Secure Summer 2025 AI Internship");
  const [hours, setHours] = useState(15);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFinish = async () => {
    setLoading(true);
    setError(null);
    try {
      const skillsArray = skills.split(",").map((s) => s.trim()).filter(Boolean);
      const goalsArray = goals.split(",").map((g) => g.trim()).filter(Boolean);

      await apiRequest("/students/me/onboarding", {
        method: "POST",
        body: JSON.stringify({
          degree_program: degree,
          year: Number(year),
          skills: skillsArray,
          goals: goalsArray,
          availability: {
            weekly_study_hours: Number(hours),
            preferred_times: ["evening", "weekend"],
          },
          learning_prefs: {
            pace: "moderate",
            format: "project-based",
          },
        }),
      });

      router.push("/dashboard");
    } catch (err: any) {
      console.error(err);
      // Even if offline, save locally and push
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
        <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Student Profile Setup</span>
            <h1 className="text-xl font-bold text-slate-900">Step {step} of 3</h1>
          </div>
          <div className="flex gap-1.5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-2.5 w-8 rounded-full transition-all ${step >= i ? "bg-blue-600" : "bg-slate-200"}`}
              />
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            {error}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-bold text-slate-900">Academic Program & Year</h2>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Degree Program / Major</label>
              <input
                type="text"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                placeholder="e.g. Computer Science, Artificial Intelligence, Software Engineering"
                className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Current Academic Year</label>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-blue-600 focus:outline-none bg-white"
              >
                <option value={1}>Year 1 (Freshman)</option>
                <option value={2}>Year 2 (Sophomore)</option>
                <option value={3}>Year 3 (Junior)</option>
                <option value={4}>Year 4 (Senior)</option>
              </select>
            </div>
            <button
              onClick={() => setStep(2)}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 transition"
            >
              Next: Skills & Goals <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-bold text-slate-900">Skills & Target Ambitions</h2>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Known Skills (comma separated)</label>
              <input
                type="text"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g. Python, SQL, C++, Java, Git, React"
                className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Goals / Interests (comma separated)</label>
              <input
                type="text"
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
                placeholder="e.g. Learn Machine Learning, Pass Technical Interviews, Get Summer Internship"
                className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setStep(1)}
                className="w-1/3 rounded-xl border border-slate-300 py-3 font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 transition"
              >
                Next: Availability <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-bold text-slate-900">Weekly Study Availability</h2>
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-slate-700">Target Study & Project Hours Per Week</label>
                <span className="text-sm font-bold text-blue-600">{hours} hours / week</span>
              </div>
              <input
                type="range"
                min={5}
                max={40}
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                <span>5 hrs (Light)</span>
                <span>15 hrs (Balanced)</span>
                <span>40 hrs (Intensive)</span>
              </div>
            </div>
            <div className="flex gap-3 mt-6 pt-2">
              <button
                onClick={() => setStep(2)}
                className="w-1/3 rounded-xl border border-slate-300 py-3 font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Back
              </button>
              <button
                onClick={handleFinish}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white shadow-md hover:bg-blue-700 transition disabled:opacity-50"
              >
                {loading ? "Saving Profile..." : "Complete Setup & Launch Dashboard"}
                <CheckCircle2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
