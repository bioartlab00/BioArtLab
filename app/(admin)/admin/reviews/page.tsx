"use client";

import { useEffect, useState, useMemo } from "react";
import { Check, X, Eye, FileText, Undo, Search, Filter } from "lucide-react";
import { fetchAdminNotes, updateNoteStatus } from "./actions";
import { CATEGORIES } from "@/lib/notes-data";

type TabState = 'pending' | 'approved';

export default function AdminReviewsPage() {
  const [notes, setNotes] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<TabState>('pending');
  const [loading, setLoading] = useState(true);

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedAuthor, setSelectedAuthor] = useState<string>("all");
  const [selectedTag, setSelectedTag] = useState<string>("all");

  const loadNotes = async () => {
    setLoading(true);
    const data = await fetchAdminNotes(activeTab === 'pending' ? 'in_review' : 'published');
    setNotes(data);
    setLoading(false);
  };

  useEffect(() => {
    loadNotes();
    // Reset filters on tab change
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedAuthor("all");
    setSelectedTag("all");
  }, [activeTab]);

  const handleApprove = async (id: string) => {
    await updateNoteStatus(id, 'published');
    setNotes(notes.filter(n => n.id !== id));
  };

  const handleReject = async (id: string) => {
    await updateNoteStatus(id, 'draft');
    setNotes(notes.filter(n => n.id !== id));
  };

  const handleUnpublish = async (id: string) => {
    await updateNoteStatus(id, 'draft');
    setNotes(notes.filter(n => n.id !== id));
  };

  const uniqueAuthors = useMemo(() => Array.from(new Set(notes.map(n => n.author_name).filter(Boolean))), [notes]);
  const uniqueTags = useMemo(() => {
    const tags = new Set<string>();
    notes.forEach(n => {
      if (n.tags && Array.isArray(n.tags)) {
        n.tags.forEach((t: string) => tags.add(t));
      }
    });
    return Array.from(tags);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return notes.filter(note => {
      const matchesSearch = (note.title || "").toLowerCase().includes(searchQuery.toLowerCase()) || 
                            (note.author_name || "").toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "all" || note.category_slug === selectedCategory || (!note.category_slug && selectedCategory === "general");
      const matchesAuthor = selectedAuthor === "all" || note.author_name === selectedAuthor;
      const matchesTag = selectedTag === "all" || (note.tags && note.tags.includes(selectedTag));
      
      return matchesSearch && matchesCategory && matchesAuthor && matchesTag;
    });
  }, [notes, searchQuery, selectedCategory, selectedAuthor, selectedTag]);

  return (
    <div className="p-8 max-w-6xl mx-auto min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>Review Queue</h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Manage notes submitted for public library publishing.</p>
        </div>
        
        {/* Tabs */}
        <div className="flex p-1 bg-gray-100 rounded-lg self-start md:self-auto">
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

      {/* Filters */}
      {activeTab === 'approved' && !loading && notes.length > 0 && (
        <div className="mb-8 p-4 rounded-xl border flex flex-col gap-4" style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-[2] min-w-[200px] w-full">
              <label className="block text-xs font-bold mb-1" style={{ color: "var(--text-secondary)" }}>Search</label>
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title or author..."
                  className="w-full pl-9 pr-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-green-500/50"
                  style={{ borderColor: "var(--border-subtle)", background: "var(--bg-panel)" }}
                />
              </div>
            </div>
            
            <div className="flex-1 min-w-[130px] w-full">
              <label className="block text-xs font-bold mb-1" style={{ color: "var(--text-secondary)" }}>Category</label>
              <select 
                value={selectedCategory} 
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border focus:outline-none"
                style={{ borderColor: "var(--border-subtle)", background: "var(--bg-panel)", textOverflow: "ellipsis" }}
              >
                <option value="all">All Categories</option>
                <option value="general">General</option>
                {CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}
              </select>
            </div>

            <div className="flex-1 min-w-[130px] w-full">
              <label className="block text-xs font-bold mb-1" style={{ color: "var(--text-secondary)" }}>Author</label>
              <select 
                value={selectedAuthor} 
                onChange={(e) => setSelectedAuthor(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border focus:outline-none"
                style={{ borderColor: "var(--border-subtle)", background: "var(--bg-panel)", textOverflow: "ellipsis" }}
              >
                <option value="all">All Authors</option>
                {uniqueAuthors.map((a, i) => <option key={i} value={a as string}>{a as string}</option>)}
              </select>
            </div>

            <div className="flex-1 min-w-[130px] w-full">
              <label className="block text-xs font-bold mb-1" style={{ color: "var(--text-secondary)" }}>Tags</label>
              <select 
                value={selectedTag} 
                onChange={(e) => setSelectedTag(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border focus:outline-none"
                style={{ borderColor: "var(--border-subtle)", background: "var(--bg-panel)", textOverflow: "ellipsis" }}
              >
                <option value="all">All Tags</option>
                {uniqueTags.map((t, i) => <option key={i} value={t as string}>{t as string}</option>)}
              </select>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-t-transparent border-green-500 rounded-full animate-spin"></div>
        </div>
      ) : filteredNotes.length === 0 ? (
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
              <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>No Notes Found</h2>
              <p className="text-sm mt-2" style={{ color: "var(--text-muted)" }}>Try adjusting your filters or search query.</p>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredNotes.map(note => (
            <div key={note.id} className="p-6 border rounded-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4" style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 mt-1">
                  {note.cover_emoji || "📄"}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-lg leading-tight truncate whitespace-normal" style={{ color: "var(--text-primary)" }}>{note.title || "Untitled Note"}</h3>
                  <div className="flex items-center flex-wrap gap-2 mt-2 text-xs" style={{ color: "var(--text-muted)" }}>
                    <span className="font-semibold text-green-700 bg-green-50 px-2 py-0.5 rounded-full whitespace-nowrap">By {note.author_name}</span>
                    <span className="hidden sm:inline">•</span>
                    <span className="capitalize whitespace-nowrap">{note.category_slug?.replace("-", " ") || "General"}</span>
                    <span className="hidden sm:inline">•</span>
                    <span className="whitespace-nowrap">{note.word_count || 0} words</span>
                    <span className="hidden sm:inline">•</span>
                    <span className="whitespace-nowrap">{activeTab === 'pending' ? 'Submitted' : 'Approved'}: {new Date(note.updated_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-4 lg:mt-0">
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
