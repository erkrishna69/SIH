import { DotPatternDemo } from "@/components/ui/demo";
import Link from "next/link";

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 flex flex-col items-center justify-center">
      <div className="w-full max-w-4xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div>
            <div className="inline-flex items-center gap-2 px-2 py-0.5 rounded text-xs font-mono font-medium bg-blue-50 text-blue-700 mb-2 border border-blue-200">
              SHADCN / MAGIC-UI COMPONENT
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">DotPattern Component Demo</h1>
            <p className="text-sm text-slate-600 mt-1">
              Live preview of <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-xs font-mono">components/ui/dot-pattern.tsx</code>
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors"
          >
            <span>← Back to NIRIKSHAN</span>
          </Link>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
          <DotPatternDemo />
        </div>
      </div>
    </div>
  );
}
