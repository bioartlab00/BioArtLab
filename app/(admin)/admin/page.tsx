import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { AdminCharts } from "@/components/admin/AdminCharts";
import { FileText, Briefcase, Box, Clock } from "lucide-react";

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const adminClient = createAdminClient();
  
  // 1. Fetch real users using Admin API
  const { data: usersData, error: usersError } = await adminClient.auth.admin.listUsers();
  const authUsers = usersData?.users || [];
  
  // 2. Fetch standard DB stats & category breakdown
  const { count: notesCount } = await supabase.from('notes').select('*', { count: 'exact', head: true });
  const { count: pendingCount } = await supabase.from('notes').select('*', { count: 'exact', head: true }).eq('publish_status', 'in_review');
  const { count: canvasCount } = await supabase.from('projects').select('*', { count: 'exact', head: true });
  
  const { data: allNotes } = await supabase.from('notes').select('category_id');
  const catMap: Record<string, number> = {};
  (allNotes || []).forEach(n => {
    const cat = n.category_id || 'general';
    catMap[cat] = (catMap[cat] || 0) + 1;
  });
  const categoryData = Object.entries(catMap).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value);

  // 3. Process time-series data for User Growth
  const dateMap: Record<string, number> = {};
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0,0,0,0);
  
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dateMap[d.toISOString().split('T')[0]] = 0;
  }
  
  let cumulativeBaseline = 0;
  authUsers.forEach(u => {
    const createdDate = new Date(u.created_at);
    if (createdDate < sevenDaysAgo) {
      cumulativeBaseline++;
    } else {
      const dStr = createdDate.toISOString().split('T')[0];
      if (dateMap[dStr] !== undefined) {
        dateMap[dStr]++;
      }
    }
  });

  const chartData = Object.keys(dateMap).sort().map(date => {
    cumulativeBaseline += dateMap[date];
    return {
      date: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      users: cumulativeBaseline
    };
  });

  // 4. Fetch Activity Feed
  const { data: recentNotes } = await supabase.from('notes').select('id, title, updated_at, category_id').order('updated_at', { ascending: false }).limit(3);
  const { data: recentJobs } = await supabase.from('jobs').select('id, title, created_at, organization').order('created_at', { ascending: false }).limit(3);
  const { data: recentProjects } = await supabase.from('projects').select('id, title, created_at').order('created_at', { ascending: false }).limit(3);
  
  const activities = [
    ...(recentNotes || []).map(n => ({ type: 'Note', id: n.id, title: n.title, sub: n.category_id, date: new Date(n.updated_at) })),
    ...(recentJobs || []).map(j => ({ type: 'Job', id: j.id, title: j.title, sub: j.organization, date: new Date(j.created_at) })),
    ...(recentProjects || []).map(p => ({ type: 'Canvas', id: p.id, title: p.title, sub: 'Studio', date: new Date(p.created_at) }))
  ].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 5);

  // 5. Estimated Storage Calculation
  const estimatedStorageBytes = ((notesCount || 0) * 12 * 1024) + ((canvasCount || 0) * 50 * 1024);
  const storageMB = (estimatedStorageBytes / (1024 * 1024)).toFixed(2);

  return (
    <div className="p-8 max-w-6xl mx-auto min-h-screen">
      <h1 className="text-3xl font-bold mb-8" style={{ color: "var(--text-primary)" }}>Platform Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-2xl border" style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>
          <p className="text-sm font-semibold mb-2" style={{ color: "var(--text-muted)" }}>Total Notes</p>
          <p className="text-4xl font-extrabold" style={{ color: "var(--text-primary)" }}>{notesCount || 0}</p>
        </div>
        
        <div className="p-6 rounded-2xl border" style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>
          <p className="text-sm font-semibold mb-2" style={{ color: "var(--text-muted)" }}>Total Canvases</p>
          <p className="text-4xl font-extrabold" style={{ color: "var(--text-primary)" }}>{canvasCount || 0}</p>
        </div>
        
        <div className="p-6 rounded-2xl border bg-orange-50 border-orange-200">
          <p className="text-sm font-semibold text-orange-600 mb-2">Pending Reviews</p>
          <p className="text-4xl font-extrabold text-orange-700">{pendingCount || 0}</p>
        </div>
        
        <div className="p-6 rounded-2xl border" style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>
          <p className="text-sm font-semibold mb-2" style={{ color: "var(--text-muted)" }}>Registered Users</p>
          <p className="text-4xl font-extrabold" style={{ color: "var(--text-primary)" }}>{authUsers.length}</p>
        </div>

        <div className="p-6 rounded-2xl border col-span-1 md:col-span-2 lg:col-span-4 flex items-center justify-between" style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>
          <div>
            <p className="text-sm font-semibold mb-1" style={{ color: "var(--text-muted)" }}>Estimated Storage Usage</p>
            <p className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>{storageMB} MB</p>
          </div>
          <div className="w-64 h-3 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-green-600" style={{ width: `${Math.max(1, (parseFloat(storageMB) / 100) * 100)}%` }}></div>
          </div>
        </div>
      </div>

      <AdminCharts userGrowth={chartData} categoryBreakdown={categoryData} />

      <div className="mt-6 p-6 rounded-2xl border bg-white shadow-sm" style={{ borderColor: "var(--border-subtle)" }}>
        <h3 className="text-lg font-bold mb-6 text-gray-800 flex items-center gap-2">
          <Clock size={20} className="text-green-700" /> Recent Workspace Activity
        </h3>
        
        {activities.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-4">No recent activity found.</p>
        ) : (
          <div className="space-y-4">
            {activities.map((act, i) => (
              <div key={i} className="flex items-start gap-4 p-4 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
                <div className={`p-3 rounded-lg ${act.type === 'Note' ? 'bg-blue-50 text-blue-600' : act.type === 'Job' ? 'bg-orange-50 text-orange-600' : 'bg-purple-50 text-purple-600'}`}>
                  {act.type === 'Note' ? <FileText size={20} /> : act.type === 'Job' ? <Briefcase size={20} /> : <Box size={20} />}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900">{act.title || "Untitled"}</h4>
                  <p className="text-xs text-gray-500 capitalize flex items-center gap-2 mt-1">
                    <span className="font-semibold text-gray-700">{act.type}</span> • {act.sub || "General"}
                  </p>
                </div>
                <div className="text-xs font-medium text-gray-400 whitespace-nowrap">
                  {act.date.toLocaleDateString()} {act.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
