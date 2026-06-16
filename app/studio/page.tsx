import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { Lock } from "lucide-react";

export default async function StudioPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="relative min-h-screen pt-24 pb-12 flex flex-col items-center justify-center container-base overflow-hidden">
      
      {/* 
        This is the actual "Studio" content. 
        It is blurred out via an overlay if the user is not authenticated.
      */}
      <div className={`w-full max-w-5xl transition-all duration-700 ${!user ? 'blur-md opacity-50 select-none pointer-events-none' : ''}`}>
        <div className="flex flex-col items-center text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4" style={{ color: "var(--text-primary)" }}>
            Your Biological Canvas
          </h1>
          <p className="text-lg md:text-xl max-w-2xl" style={{ color: "var(--text-secondary)" }}>
            Welcome to the Studio. Start building interactive biological diagrams, pathways, and annotations.
          </p>
        </div>
        
        {/* Placeholder Studio UI */}
        <div 
          className="w-full aspect-video rounded-3xl border shadow-xl flex items-center justify-center"
          style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)" }}
        >
          <div className="flex flex-col items-center justify-center text-center p-8">
            <div className="w-24 h-24 mb-6 rounded-2xl flex items-center justify-center" style={{ background: "var(--bg-panel)", border: "1px dashed var(--border-subtle)" }}>
              <span className="text-4xl">🔬</span>
            </div>
            <h3 className="text-2xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>Start a new project</h3>
            <p style={{ color: "var(--text-secondary)" }}>Select a template or start from scratch.</p>
          </div>
        </div>
      </div>

      {/* Blurred Lock Overlay for unauthenticated users */}
      {!user && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/5 dark:bg-black/40 backdrop-blur-sm p-4">
          <div 
            className="max-w-md w-full p-8 rounded-3xl border shadow-2xl flex flex-col items-center text-center transform transition-all hover:scale-[1.02]"
            style={{ background: "var(--bg-panel)", borderColor: "var(--border-subtle)" }}
          >
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-6" style={{ background: "var(--bg-sunken)" }}>
              <Lock size={32} style={{ color: "var(--text-secondary)" }} />
            </div>
            <h2 className="text-2xl font-bold mb-3" style={{ color: "var(--text-primary)" }}>
              Unlock the Studio
            </h2>
            <p className="mb-8" style={{ color: "var(--text-secondary)" }}>
              You need an account to create and save custom biological diagrams.
            </p>
            <Link
              href="/login"
              className="w-full py-4 rounded-xl font-bold text-white shadow-lg transition-transform hover:scale-105"
              style={{ background: "#FF5722", boxShadow: "0 4px 14px rgba(255,87,34,0.4)" }}
            >
              Log In to Continue
            </Link>
          </div>
        </div>
      )}

    </div>
  );
}
