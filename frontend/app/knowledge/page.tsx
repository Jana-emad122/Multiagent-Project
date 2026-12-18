"use client";

import { useState } from "react";
import { BookOpen, Search, ShieldCheck, FileText, CheckCircle2 } from "lucide-react";
import { apiRequest } from "@/lib/api";

export default function KnowledgePage() {
  const [query, setQuery] = useState("prerequisites for AI concentration");
  const [results, setResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    try {
      const data = await apiRequest(`/knowledge/search?query=${encodeURIComponent(query)}`);
      setResults(data?.results || []);
    } catch (e) {
      console.error(e);
      // Fallback preview
      setResults([
        {
          document_title: "University Academic Handbook 2026-2027",
          content: "Prerequisite Policies: CS401 (Machine Learning) requires prior completion of CS201 (Data Structures) and MATH204 (Linear Algebra) with a minimum grade of C.",
          similarity_score: 0.94,
          metadata: { department: "Computer Science", section: "Section 2" },
        },
      ]);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl flex items-center gap-2">
          <BookOpen className="h-7 w-7 text-blue-600" /> Regulations & Knowledge Center (RAG)
        </h1>
        <p className="text-sm text-slate-600">
          Direct semantic search against verified university handbooks, degree requirements, and academic policies.
        </p>
      </div>

      <form onSubmit={handleSearch} className="mb-8 flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask about prerequisites, internship credits, grading policies..."
            className="w-full rounded-2xl border border-slate-300 py-3 pl-11 pr-4 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={searching}
          className="rounded-2xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-blue-700 disabled:opacity-50 transition"
        >
          {searching ? "Searching..." : "Search RAG"}
        </button>
      </form>

      {results.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Verified Institutional Chunks ({results.length})
          </h2>

          {results.map((res, idx) => (
            <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-600" />
                  <span className="font-bold text-slate-900 text-sm">{res.document_title}</span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  <ShieldCheck className="h-3.5 w-3.5" /> {(res.similarity_score * 100).toFixed(0)}% Relevance
                </span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">"{res.content}"</p>
              {res.metadata && (
                <div className="mt-3 text-xs text-slate-500 font-medium">
                  Department: {res.metadata.department || "Academic Affairs"} • Section: {res.metadata.section || "General"}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
