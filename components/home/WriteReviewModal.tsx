"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { FeedbackWidget } from "@/components/ui/FeedbackWidget";
import { X, Loader2 } from "lucide-react";

export function WriteReviewModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [institution, setInstitution] = useState("");
  const [quote, setQuote] = useState("");
  const [rating, setRating] = useState("4");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2);
  };

  const getRandomColor = () => {
    const colors = ["#2D6A4F", "#B5838D", "#E5989B", "#6D6875", "#4A4E69", "#22223B", "#FCA311", "#14213D"];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const avatar = getInitials(name);
    const avatar_color = getRandomColor();

    const { error } = await supabase.from("reviews").insert({
      name,
      role,
      institution,
      quote,
      rating: parseInt(rating),
      avatar,
      avatar_color,
      status: "approved"
    });

    if (error) {
      console.error(error);
      setError("Failed to submit review. Please try again.");
      setLoading(false);
    } else {
      setSuccess(true);
      setLoading(false);
      setTimeout(() => {
        setSuccess(false);
        onClose();
        window.location.reload(); // Refresh to see the new review
      }, 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div 
        className="w-full max-w-md rounded-2xl shadow-2xl relative overflow-hidden flex flex-col"
        style={{ background: "var(--bg-panel)", border: "1px solid var(--border-subtle)" }}
      >
        <div className="flex justify-between items-center p-6 border-b" style={{ borderColor: "var(--border-subtle)" }}>
          <h2 className="text-xl font-bold font-heading" style={{ color: "var(--text-primary)" }}>
            Share Your Thoughts
          </h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-black/5 transition-colors">
            <X size={20} style={{ color: "var(--text-secondary)" }} />
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <span className="text-3xl">🎉</span>
            </div>
            <h3 className="text-xl font-bold text-green-800 mb-2">Thank You!</h3>
            <p style={{ color: "var(--text-secondary)" }}>Your review has been successfully posted.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
            {error && (
              <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-200">
                {error}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold" style={{ color: "var(--text-secondary)" }}>How was your experience?</label>
              <div className="flex justify-center p-4 bg-black/5 rounded-xl">
                <FeedbackWidget value={rating} onChange={setRating} />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold" style={{ color: "var(--text-secondary)" }}>Your Name</label>
              <input 
                required
                type="text" 
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Dr. Jane Doe"
                className="px-4 py-3 rounded-xl border text-sm"
                style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
              />
            </div>

            <div className="flex gap-4">
              <div className="flex flex-col gap-1.5 flex-1">
                <label className="text-sm font-semibold" style={{ color: "var(--text-secondary)" }}>Role</label>
                <input 
                  required
                  type="text" 
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  placeholder="e.g. Researcher"
                  className="px-4 py-3 rounded-xl border text-sm"
                  style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                />
              </div>
              <div className="flex flex-col gap-1.5 flex-1">
                <label className="text-sm font-semibold" style={{ color: "var(--text-secondary)" }}>Institution</label>
                <input 
                  required
                  type="text" 
                  value={institution}
                  onChange={e => setInstitution(e.target.value)}
                  placeholder="e.g. Stanford"
                  className="px-4 py-3 rounded-xl border text-sm"
                  style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold" style={{ color: "var(--text-secondary)" }}>Your Review</label>
              <textarea 
                required
                value={quote}
                onChange={e => setQuote(e.target.value)}
                placeholder="How has BioArtLab helped your research?"
                rows={3}
                className="px-4 py-3 rounded-xl border text-sm resize-none"
                style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="mt-2 w-full flex justify-center items-center gap-2 py-3.5 rounded-xl font-bold text-white transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:hover:translate-y-0 disabled:cursor-not-allowed"
              style={{ 
                background: "linear-gradient(135deg, var(--green-600), var(--green-800))",
              }}
            >
              {loading ? <Loader2 className="animate-spin" size={18} /> : "Submit Review"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
