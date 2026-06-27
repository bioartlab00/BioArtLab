"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { Check, X, Eye, FileText, Undo } from "lucide-react";

type TabState = 'pending' | 'approved';

export default function AdminReviewsPage() {
  const [notes, setNotes] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<TabState>('pending');
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchNotes = async (status: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('publish_status', status)
      .order('updated_at', { ascending: false });
      
    if (data) setNotes(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchNotes(activeTab === 'pending' ? 'in_review' : 'published');
  }, [activeTab]);

  const handleApprove = async (id: string) => {
    await supabase.from('notes').update({ publish_status: 'published' }).eq('id', id);
    setNotes(notes.filter(n => n.id !== id));
  };

  const handleReject = async (id: string) => {
    await supabase.from('notes').update({ publish_status: 'draft' }).eq('id', id);
    setNotes(notes.filter(n => n.id !== id));
  };

  const handleUnpublish = async (id: string) => {
    await supabase.from('notes').update({ publish_status: 'draft' }).eq('id', id);
    setNotes(notes.filter(n => n.id !== id));
  };

  return (
    <div className="p-8 max-w-5xl mx-auto min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>Review Queue</h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Manage notes submitted for public library publishing.</p>
        </div>
        
        {/* Tabs */}
        <div className="flex p-1 bg-gray-100 rounded-lg">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-2 text-sm font-bold rounded-md transition-all ${activeTab === 'pending' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Pending
          </button>
          <button
            onClick={() => setActiveTab('approved')}
            className={`px-4 py-2 text-sm font-bold rounded-md transition-all ${activeTab === 'approved' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Approved
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-t-transparent border-green-500 rounded-full animate-spin"></div>
        </div>
      ) : notes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 text-center border-2 border-dashed rounded-3xl" style={{ borderColor: "var(--border-subtle)" }}>
          {activeTab === 'pending' ? (
            <>
              <Check className="w-16 h-16 text-green-500 mb-4 opacity-50" />
              <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>All Caught Up!</h2>
              <p className="text-sm mt-2" style={{ color: "var(--text-muted)" }}>There are no notes currently pending review.</p>
            </>
          ) : (
             <>
              <FileText className="w-16 h-16 text-gray-400 mb-4 opacity-50" />
              <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>No Approved Notes</h2>
              <p className="text-sm mt-2" style={{ color: "var(--text-muted)" }}>Notes you approve will appear here.</p>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {notes.map(note => (
            <div key={note.id} className="p-6 border rounded-2xl flex items-center justify-between" style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-2xl">
                  {note.cover_emoji || "📄"}
                </div>
                <div>
                  <h3 className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>{note.title || "Untitled Note"}</h3>
                  <div className="flex items-center gap-3 mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                    <span className="capitalize">{note.category_id || "General"}</span>
                    <span>•</span>
                    <span>{note.word_count || 0} words</span>
                    <span>•</span>
                    <span>{activeTab === 'pending' ? 'Submitted' : 'Approved'}: {new Date(note.updated_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => window.open(`/notes/create?id=${note.id}`, '_blank')}
                  className="p-2 border rounded-lg text-gray-500 hover:bg-gray-50 hover:text-gray-800 transition-colors"
                  title="View Note"
                >
                  <Eye size={18} />
                </button>
                
                {activeTab === 'pending' ? (
                  <>
                    <button 
                      onClick={() => handleApprove(note.id)}
                      className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 hover:bg-green-200 rounded-lg font-bold text-sm transition-colors"
                    >
                      <Check size={16} /> Approve
                    </button>
                    <button 
                      onClick={() => handleReject(note.id)}
                      className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg font-bold text-sm transition-colors border border-red-100"
                    >
                      <X size={16} /> Reject
                    </button>
                  </>
                ) : (
                  <button 
                    onClick={() => handleUnpublish(note.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-orange-50 text-orange-600 hover:bg-orange-100 rounded-lg font-bold text-sm transition-colors border border-orange-100"
                  >
                    <Undo size={16} /> Unpublish
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
