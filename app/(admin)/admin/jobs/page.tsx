import { JobsEditorClient } from "@/components/admin/JobsEditorClient";

export default function AdminJobsPage() {
  return (
    <div className="p-8 max-w-5xl mx-auto min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>Scientific Job Postings</h1>
        <p style={{ color: "var(--text-muted)" }}>Manage the careers feed for your users.</p>
      </div>

      <JobsEditorClient />
    </div>
  );
}
