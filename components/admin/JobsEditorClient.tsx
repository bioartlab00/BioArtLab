"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Briefcase, ExternalLink, RefreshCw } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { JobListing, JobLevel, BioCategory } from "@/lib/types";

export function JobsEditorClient() {
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTags, setEditingTags] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('jobs').select('*').order('created_at', { ascending: false });
    if (!error && data) {
      setJobs(data as JobListing[]);
    }
    setLoading(false);
  };

  const handleAdd = async () => {
    const newJob = {
      title: "New Job Posting",
      organization: "Company Name",
      location: "Remote",
      type: "Full-time",
      level: "Entry",
      category: "general",
      salary: "$0 - $0",
      apply_url: "https://",
      status: "draft"
    };
    
    const { data, error } = await supabase.from('jobs').insert(newJob).select().single();
    if (!error && data) {
      setJobs([data as JobListing, ...jobs]);
      setEditingId(data.id);
      setEditingTags("");
    }
  };

  const handleUpdate = async (id: string, field: keyof JobListing, value: any) => {
    // Optimistic update
    setJobs(jobs.map(j => j.id === id ? { ...j, [field]: value } : j));
    // Supabase update
    await supabase.from('jobs').update({ [field]: value }).eq('id', id);
  };

  const handleDelete = async (id: string) => {
    setJobs(jobs.filter(j => j.id !== id));
    await supabase.from('jobs').delete().eq('id', id);
  };

  if (loading) {
    return <div className="animate-pulse flex space-x-4"><div className="h-4 bg-gray-200 rounded w-1/4"></div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>Active Postings</h2>
        <div className="flex gap-3">
          <button onClick={fetchJobs} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold border hover:bg-gray-50 text-gray-600">
            <RefreshCw size={16} /> Refresh
          </button>
          <button onClick={handleAdd} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity" style={{ background: "var(--green-800)" }}>
            <Plus size={16} /> New Job
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {jobs.map(job => (
          <div key={job.id} className="p-5 rounded-2xl border" style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>
            {editingId === job.id ? (
              <div className="space-y-3">
                <input value={job.title} onChange={e => handleUpdate(job.id, 'title', e.target.value)} className="w-full font-bold text-lg p-2 border rounded" placeholder="Job Title" />
                <input value={job.organization} onChange={e => handleUpdate(job.id, 'organization', e.target.value)} className="w-full text-sm p-2 border rounded" placeholder="Company Name" />
                
                <div className="grid grid-cols-2 gap-2">
                  <input value={job.location} onChange={e => handleUpdate(job.id, 'location', e.target.value)} className="w-full text-sm p-2 border rounded" placeholder="Location" />
                  <input value={job.salary} onChange={e => handleUpdate(job.id, 'salary', e.target.value)} className="w-full text-sm p-2 border rounded" placeholder="Salary Range" />
                  
                  <select value={job.type} onChange={e => handleUpdate(job.id, 'type', e.target.value)} className="w-full text-sm p-2 border rounded">
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                    <option value="Fellowship">Fellowship</option>
                  </select>

                  <select value={job.level} onChange={e => handleUpdate(job.id, 'level', e.target.value)} className="w-full text-sm p-2 border rounded">
                    <option value="Entry">Entry</option>
                    <option value="Mid-Level">Mid-Level</option>
                    <option value="Senior">Senior</option>
                    <option value="Principal">Principal</option>
                    <option value="Academic">Academic</option>
                  </select>

                  <select value={job.category} onChange={e => handleUpdate(job.id, 'category', e.target.value)} className="w-full text-sm p-2 border rounded">
                    <option value="botany">Botany</option>
                    <option value="genetics">Genetics</option>
                    <option value="cell-biology">Cell Biology</option>
                    <option value="microbiology">Microbiology</option>
                    <option value="ecology">Ecology</option>
                    <option value="zoology">Zoology</option>
                    <option value="biochemistry">Biochemistry</option>
                    <option value="physiology">Physiology</option>
                    <option value="anatomy">Anatomy</option>
                    <option value="evolutionary-biology">Evolutionary Bio</option>
                    <option value="bioinformatics">Bioinformatics</option>
                    <option value="immunology">Immunology</option>
                    <option value="general">General</option>
                  </select>

                  <select value={job.status} onChange={e => handleUpdate(job.id, 'status', e.target.value)} className="w-full text-sm p-2 border rounded">
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <input type="checkbox" id={`featured-${job.id}`} checked={job.featured || false} onChange={e => handleUpdate(job.id, 'featured', e.target.checked)} className="rounded text-green-600 focus:ring-green-500" />
                  <label htmlFor={`featured-${job.id}`} className="text-sm font-medium text-gray-700 cursor-pointer">Featured Posting</label>
                </div>

                <div>
                  <input 
                    value={editingTags} 
                    onChange={e => {
                      setEditingTags(e.target.value);
                      handleUpdate(job.id, 'tags', e.target.value.split(",").map(t => t.trim()).filter(Boolean));
                    }} 
                    className="w-full text-sm p-2 border rounded" 
                    placeholder="Tags (comma separated) e.g. CRISPR, PCR" 
                  />
                </div>

                <div className="relative">
                  <ExternalLink className="absolute left-3 top-2.5 text-gray-400" size={16} />
                  <input value={job.apply_url || ""} onChange={e => handleUpdate(job.id, 'apply_url', e.target.value)} className="w-full text-sm pl-9 p-2 border rounded" placeholder="https://external-apply-link.com" />
                </div>

                <textarea
                  value={job.description || ""}
                  onChange={e => handleUpdate(job.id, 'description', e.target.value)}
                  className="w-full text-sm p-2 border rounded resize-none"
                  placeholder="Job description..."
                  rows={3}
                />

                <div className="flex justify-end gap-2 pt-2">
                  <button onClick={() => setEditingId(null)} className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors">Done</button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>{job.title}</h3>
                  <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-full ${job.status === 'active' ? 'bg-green-100 text-green-800' : job.status === 'closed' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>
                    {job.status}
                  </span>
                </div>
                <div className="flex items-center gap-2 mb-4" style={{ color: "var(--text-muted)" }}>
                  <Briefcase size={14} />
                  <span className="text-sm font-medium">{job.organization}</span>
                  <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full ml-auto">{job.type}</span>
                </div>
                <div className="flex justify-between items-center text-sm font-medium mb-3" style={{ color: "var(--text-muted)" }}>
                  <span>{job.location}</span>
                  <span>{job.salary}</span>
                </div>
                
                {job.description && (
                  <p className="text-sm text-[var(--text-secondary)] line-clamp-2 mt-2">{job.description}</p>
                )}
                
                {job.apply_url && job.apply_url !== "https://" && (
                   <div className="mt-4 pt-4 border-t flex items-center gap-2 text-sm text-blue-600 truncate" style={{ borderColor: "var(--border-subtle)" }}>
                     <ExternalLink size={14} className="shrink-0" />
                     <a href={job.apply_url} target="_blank" rel="noreferrer" className="hover:underline truncate">{job.apply_url}</a>
                   </div>
                )}

                <div className="flex justify-end gap-3 mt-4 pt-4 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                  <button onClick={() => {
                    setEditingId(job.id);
                    setEditingTags((job.tags || []).join(", "));
                  }} className="text-sm font-medium text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(job.id)} className="text-sm font-medium text-red-600 hover:underline">Delete</button>
                </div>
              </div>
            )}
          </div>
        ))}
        {jobs.length === 0 && (
          <div className="col-span-full py-12 text-center border-2 border-dashed rounded-2xl" style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}>
            <p>No job postings yet. Create one to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}
