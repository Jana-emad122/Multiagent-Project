import "./globals.css";
import Link from "next/link";
import { 
  Compass, 
  Sparkles, 
  Calendar, 
  Briefcase, 
  BookOpen, 
  ShieldCheck, 
  User, 
  LayoutDashboard 
} from "lucide-react";

export const metadata = {
  title: "Multi-Agent University AI Platform",
  description: "Autonomous Academic & Career Copilot for University Students",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
        {/* Navigation Bar */}
        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-md">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <span className="font-bold text-slate-900 tracking-tight">University AI</span>
                <span className="ml-1.5 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">Multi-Agent</span>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              <Link href="/dashboard" className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900">
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </Link>
              <Link href="/chat" className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900">
                <Sparkles className="h-4 w-4 text-blue-600" /> AI Copilot
              </Link>
              <Link href="/roadmap" className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900">
                <Compass className="h-4 w-4" /> Roadmap
              </Link>
              <Link href="/schedule" className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900">
                <Calendar className="h-4 w-4" /> Schedule
              </Link>
              <Link href="/career" className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900">
                <Briefcase className="h-4 w-4" /> Career
              </Link>
              <Link href="/knowledge" className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900">
                <BookOpen className="h-4 w-4" /> Regulations (RAG)
              </Link>
              <Link href="/admin" className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900">
                <ShieldCheck className="h-4 w-4" /> Admin
              </Link>
            </nav>

            <div className="flex items-center gap-3">
              <Link href="/login" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition">
                Sign In
              </Link>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1">{children}</main>

        {/* Footer */}
        <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
          <p>© 2026 Multi-Agent University AI Platform — Built with LangGraph, FastAPI & Next.js</p>
        </footer>
      </body>
    </html>
  );
}
