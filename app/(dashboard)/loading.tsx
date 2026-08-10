import { Loader2 } from "lucide-react";

export default function DashboardLoading() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center" style={{ background: "var(--bg-base)" }}>
      <Loader2 className="w-8 h-8 animate-spin" style={{ color: "var(--green-500)" }} />
      <p className="mt-4 text-sm font-medium" style={{ color: "var(--text-secondary)" }}>Loading your workspace...</p>
    </div>
  );
}
