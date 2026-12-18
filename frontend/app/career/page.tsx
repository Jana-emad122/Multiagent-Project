"use client";

import { useEffect, useRef, useState } from "react";
import { 
  Briefcase, 
  Upload, 
  CheckCircle2, 
  Sparkles, 
  AlertCircle, 
  ExternalLink, 
  FileText, 
  ArrowRight, 
  Check, 
  Filter, 
  FileCode, 
  PlusCircle 
} from "lucide-react";
import { apiRequest } from "@/lib/api";

export default function CareerPage() {
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [cvFeedback, setCvFeedback] = useState<any>(null);
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [pastedText, setPastedText] = useState("");
  const [showPasteModal, setShowPasteModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filterCategories = [
    "All",
    "AI & Data Science",
    "Frontend & Web",
    "Cloud & DevOps",
    "Cybersecurity",
    "Mobile & Game Dev",
  ];

  useEffect(() => {
    async function loadOpps() {
      try {
        const res = await apiRequest("/career/opportunities");
        if (Array.isArray(res) && res.length > 0) {
          setOpportunities(res);
        }
      } catch (e) {
        console.error("Failed to load opportunities:", e);
      }
    }
    loadOpps();
  }, []);

  const sendCVToBackend = async (text: string, filename: string) => {
    setAnalyzing(true);
    try {
      const res = await apiRequest("/career/analyze-cv", {
        method: "POST",
        body: JSON.stringify({
          text: text,
          filename: filename,
        }),
      });

      if (res) {
        setCvFeedback(res);
        if (res.matched_opportunities && res.matched_opportunities.length > 0) {
          setOpportunities(res.matched_opportunities);
          setSelectedFilter("All");
        }
      }
    } catch (err) {
      console.error("Failed to analyze CV:", err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFile(file.name);

    try {
      // Read file content as text
      const reader = new FileReader();
      reader.onload = async (event) => {
        const rawContent = (event.target?.result as string) || "";
        // Clean out null bytes/binary artifacts to get plain words
        const cleaned = rawContent.replace(/[^\x20-\x7E\n\t]/g, " ");
        await sendCVToBackend(cleaned, file.name);
      };
      reader.readAsText(file);
    } catch (err) {
      await sendCVToBackend(`Resume of student with focus on ${file.name}`, file.name);
    }
  };

  const handlePasteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pastedText.trim()) return;
    setUploadedFile("Pasted_Skills_Profile.txt");
    await sendCVToBackend(pastedText, "Pasted_Skills_Profile.txt");
    setShowPasteModal(false);
  };

  const triggerUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Quick preset skills for 1-click testing
  const testSkillPresets = [
    { label: "Frontend Stack (React, Next.js, Tailwind, TypeScript)", text: "Frontend developer proficient in React, Next.js 14, TypeScript, Tailwind CSS, Redux, HTML5, CSS3, REST APIs, Git." },
    { label: "DevOps & Cloud (Docker, Kubernetes, AWS, Linux, CI/CD)", text: "DevOps engineer with experience in Docker containerization, Kubernetes orchestration, AWS cloud EC2/S3, Linux system admin, CI/CD pipelines, Python, Git." },
    { label: "Cybersecurity (Pentesting, Linux, Networking, SOC)", text: "Cybersecurity student with hands-on skills in Penetration Testing, Ethical Hacking, Linux Security, Wireshark, Networking, Cryptography, SOC log analysis." },
    { label: "AI & Deep Learning (PyTorch, OpenCV, NLP, Python)", text: "AI researcher experienced in Python, PyTorch, TensorFlow, Computer Vision, OpenCV, NLP, Scikit-Learn, Pandas, Linear Algebra." },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".pdf,.doc,.docx,.txt,.md,.json"
        className="hidden"
      />

      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700 mb-2">
          <Briefcase className="h-3.5 w-3.5" /> Career Agent Hub
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl flex items-center gap-2">
          Career Hub & Internship Matching
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Upload your resume or paste your skill stack. The Career Agent dynamically cross-references your skills against active tech internships.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left 2 Cols: Matched Opportunities List */}
        <div className="lg:col-span-2 space-y-5">
          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {cvFeedback ? (
                  <span className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-emerald-600" />
                    Internships Tailored to "{cvFeedback.primary_domain || 'Your Profile'}" ({opportunities.length})
                  </span>
                ) : (
                  <span>Explore Verified Tech Internships ({opportunities.length})</span>
                )}
              </h2>
              {cvFeedback && (
                <p className="text-xs text-slate-500 mt-0.5">
                  Ranked dynamically based on <strong className="text-slate-700">{cvFeedback.filename}</strong>
                </p>
              )}
            </div>
          </div>

          {/* Internship Cards */}
          <div className="space-y-4">
            {opportunities.map((opp, idx) => {
              const matchScore = opp.match_score || Math.max(65, 95 - idx * 6);
              const scoreColor = matchScore >= 85 
                ? "bg-emerald-100 text-emerald-800 border-emerald-200" 
                : matchScore >= 70 
                ? "bg-blue-100 text-blue-800 border-blue-200" 
                : "bg-amber-100 text-amber-800 border-amber-200";

              return (
                <div
                  key={opp.id || idx}
                  className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:border-emerald-300 transition"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{opp.title}</h3>
                      <p className="text-xs font-semibold text-slate-600 mt-0.5">
                        {opp.company} • <span className="text-slate-500 font-normal">{opp.location}</span>
                      </p>
                      {opp.description && (
                        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                          {opp.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold border ${scoreColor}`}>
                        {matchScore}% Match
                      </span>
                      <a
                        href={opp.source_url || opp.url || "https://example.com"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition"
                        title="View Official Listing"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>
                  </div>

                  {/* Skills Breakdown */}
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Required Tech Stack</div>
                    <div className="flex flex-wrap gap-1.5">
                      {opp.matched_skills && opp.matched_skills.length > 0 ? (
                        <>
                          {opp.matched_skills.map((sk: string, sIdx: number) => (
                            <span
                              key={`match-${sIdx}`}
                              className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 flex items-center gap-1"
                              title="Matched with your CV!"
                            >
                              <Check className="h-3 w-3" /> {sk}
                            </span>
                          ))}
                          {opp.missing_skills?.map((sk: string, sIdx: number) => (
                            <span
                              key={`miss-${sIdx}`}
                              className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-600"
                              title="Skill Gap – Add to roadmap"
                            >
                              + {sk}
                            </span>
                          ))}
                        </>
                      ) : (
                        opp.required_skills?.map((sk: string, sIdx: number) => (
                          <span
                            key={sIdx}
                            className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                          >
                            {sk}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Col: AI CV Analyzer & Quick Skill Selectors */}
        <div className="space-y-6">
          {/* Upload / Input Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-emerald-600" /> Career Agent CV Matcher
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Upload your CV or paste your skills. The Career Agent extracts keywords and re-ranks all internships dynamically.
            </p>

            <button
              onClick={triggerUploadClick}
              disabled={analyzing}
              className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/40 py-6 px-4 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 transition text-center cursor-pointer mb-3"
            >
              <Upload className="h-6 w-6 text-emerald-600 mb-0.5" />
              {analyzing ? (
                <span className="font-bold">Analyzing skills & matching opportunities...</span>
              ) : uploadedFile ? (
                <span>✓ Active: <strong className="text-slate-900">{uploadedFile}</strong> (Click to Change)</span>
              ) : (
                <span>Click to Browse & Upload Resume (.pdf, .docx, .txt)</span>
              )}
            </button>

            <button
              onClick={() => setShowPasteModal(!showPasteModal)}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-xs"
            >
              <FileCode className="h-4 w-4 text-slate-500" />
              {showPasteModal ? "Hide Paste Box" : "Or Paste Skills / CV Text"}
            </button>

            {/* Quick Paste Area */}
            {showPasteModal && (
              <form onSubmit={handlePasteSubmit} className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                <label className="block text-xs font-semibold text-slate-700">Paste Skills / Resume Text:</label>
                <textarea
                  rows={4}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="e.g. React, Next.js, TypeScript, Tailwind CSS, Node.js, Git, HTML, CSS..."
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={analyzing || !pastedText.trim()}
                  className="w-full rounded-xl bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition disabled:opacity-50"
                >
                  Analyze Pasted Stack & Update Internships
                </button>
              </form>
            )}

            {/* Quick 1-Click Skill Presets */}
            <div className="mt-4 border-t border-slate-100 pt-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Try a Sample Skill Profile:</div>
              <div className="space-y-1.5">
                {testSkillPresets.map((preset, pIdx) => (
                  <button
                    key={pIdx}
                    onClick={() => {
                      setUploadedFile(preset.label.split("(")[0].trim() + " Profile");
                      sendCVToBackend(preset.text, preset.label.split("(")[0].trim() + ".pdf");
                    }}
                    disabled={analyzing}
                    className="w-full text-left rounded-lg bg-slate-50 hover:bg-emerald-50 hover:text-emerald-800 p-2 text-[11px] text-slate-700 transition border border-slate-100 flex items-center justify-between"
                  >
                    <span className="font-semibold">{preset.label.split("(")[0]}</span>
                    <ArrowRight className="h-3 w-3 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>

            {/* Analysis Result Card */}
            {cvFeedback && (
              <div className="mt-6 space-y-4 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Match Quality</span>
                  <span className="text-sm font-extrabold text-emerald-700">{cvFeedback.score} / 10</span>
                </div>

                <div>
                  <span className="text-xs font-bold text-slate-800">Extracted Skills ({cvFeedback.extracted_skills?.length || 0}):</span>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {cvFeedback.extracted_skills?.map((s: string, i: number) => (
                      <span key={i} className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-xs font-bold text-emerald-800">Key Strengths:</span>
                  <ul className="mt-1 space-y-1 text-xs text-slate-600 list-disc list-inside">
                    {cvFeedback.strengths?.map((str: string, i: number) => (
                      <li key={i}>{str}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <span className="text-xs font-bold text-amber-800">Target Recommendations:</span>
                  <ul className="mt-1 space-y-1 text-xs text-slate-600 list-disc list-inside">
                    {cvFeedback.improvements?.map((imp: string, i: number) => (
                      <li key={i}>{imp}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
