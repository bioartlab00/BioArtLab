"use client";

import { useState } from "react";
import { Camera } from "lucide-react";
import { AnimatedToggle } from "@/components/ui/AnimatedToggle";

export function SettingsClient({ user }: { user: any }) {
  const [name, setName] = useState(user?.user_metadata?.full_name || user?.user_metadata?.name || "");
  const [notifications, setNotifications] = useState({
    emailUpdates: true,
    marketing: false,
  });

  const handleNameChange = (e: React.FocusEvent<HTMLInputElement>) => {
    const newVal = e.target.value;
    if (newVal !== (user?.user_metadata?.full_name || user?.user_metadata?.name || "")) {
      if (window.confirm("Are you sure you want to update your name?")) {
        // save logic
      } else {
        setName(user?.user_metadata?.full_name || user?.user_metadata?.name || "");
      }
    }
  };

  const handleToggle = (key: keyof typeof notifications) => {
    if (window.confirm("Are you sure you want to change this preference?")) {
      setNotifications(n => ({ ...n, [key]: !n[key] }));
    }
  };

  const displayName = name || user?.email?.split("@")[0] || "Scientist";

  return (
    <div className="max-w-2xl mx-auto w-full pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2" style={{ color: "var(--text-primary)" }}>Settings</h1>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Manage your account settings and preferences.</p>
      </div>

      <div className="space-y-10">
        
        {/* Main Content */}
        <div className="space-y-10">
          
          {/* Profile Section */}
          <section className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-1" style={{ color: "var(--text-primary)" }}>Public Profile</h2>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>This information will be displayed on your projects and exported files.</p>
            </div>
            
            <div className="p-6 rounded-2xl border flex flex-col sm:flex-row gap-6 items-start" style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>
              <div className="relative group cursor-pointer flex-shrink-0">
                <div className="w-24 h-24 rounded-full flex items-center justify-center overflow-hidden border-2" style={{ background: "var(--border-subtle)", borderColor: "var(--border-subtle)" }}>
                  {user?.user_metadata?.avatar_url ? (
                    <img src={user.user_metadata.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl font-bold uppercase" style={{ color: "var(--text-muted)" }}>{displayName.charAt(0)}</span>
                  )}
                </div>
                <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera size={24} className="text-white" />
                </div>
              </div>

              <div className="flex-1 space-y-4 w-full">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onBlur={handleNameChange}
                    className="w-full px-4 py-2.5 rounded-xl border outline-none transition-colors focus:border-[var(--green-400)] focus:ring-1 focus:ring-[var(--green-400)]"
                    style={{ background: "transparent", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                    placeholder="e.g. Rosalind Franklin"
                  />
                </div>
              </div>
            </div>
          </section>

          <hr className="border-t" style={{ borderColor: "var(--border-subtle)" }} />

          {/* Preferences Section */}
          <section className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-1" style={{ color: "var(--text-primary)" }}>Preferences</h2>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>Customize your BioArtLab experience.</p>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-xl border flex items-center justify-between transition-colors hover:bg-[var(--bg-sunken)]" style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>
                <div>
                  <h3 className="font-medium text-sm" style={{ color: "var(--text-primary)" }}>Product Updates</h3>
                  <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>Receive emails about new features and improvements.</p>
                </div>
                <div className="flex-shrink-0">
                  <AnimatedToggle checked={notifications.emailUpdates} onChange={() => handleToggle('emailUpdates')} />
                </div>
              </div>

              <div className="p-4 rounded-xl border flex items-center justify-between transition-colors hover:bg-[var(--bg-sunken)]" style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>
                <div>
                  <h3 className="font-medium text-sm" style={{ color: "var(--text-primary)" }}>Marketing & Offers</h3>
                  <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>Receive emails about promotions and community events.</p>
                </div>
                <div className="flex-shrink-0">
                  <AnimatedToggle checked={notifications.marketing} onChange={() => handleToggle('marketing')} />
                </div>
              </div>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
