"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Loader2, ArrowLeft } from "lucide-react";
import styles from "./login.module.css";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"email" | "otp">("email");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState<string | null>(null);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [isCardOpen, setIsCardOpen] = useState(false);

  // Force card open when typing, error exists, or manually clicked
  const isFormActive = step === "otp" || email.length > 0 || error !== null || isCardOpen;

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || "Failed to initialize Google login.");
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email.");
      return;
    }
    setLoading(true);
    setError(null);
    
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: true,
        },
      });
      
      if (error) throw error;
      
      setStep("otp");
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch (err: any) {
      setError(err.message || "Failed to send login code.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const code = otp.join("");
    if (code.length !== 6) {
      setError("Enter the full 6-digit code.");
      return;
    }
    
    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token: code,
        type: "email",
      });

      if (error) throw error;

      if (data.session) {
        router.push("/dashboard");
      }
    } catch (err: any) {
      setError(err.message || "Invalid code. Please try again.");
      setLoading(false);
      setOtp(["", "", "", "", "", ""]);
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) value = value.slice(-1);
    if (!/^[0-9]*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
    
    if (value && index === 5 && newOtp.every((d) => d !== "")) {
      setTimeout(() => {
        const fullCode = newOtp.join("");
        if (fullCode.length === 6 && !loading) {
          handleVerifyOtp();
        }
      }, 0);
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6).split("");
    const numericData = pastedData.filter(char => /^[0-9]$/.test(char));
    
    if (numericData.length > 0) {
      const newOtp = [...otp];
      for (let i = 0; i < numericData.length; i++) {
        if (i < 6) newOtp[i] = numericData[i];
      }
      setOtp(newOtp);
      const nextFocus = Math.min(numericData.length, 5);
      otpRefs.current[nextFocus]?.focus();
    }
  };

  return (
    <div 
      className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden" 
      style={{ background: "var(--bg-base)" }}
    >
      
      {/* Background Image Overlay */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <Image
          src="/icons/bg.png"
          alt="BioArtLab Background"
          fill
          sizes="100vw"
          className="object-cover opacity-20"
          priority
        />
      </div>

      {/* Top Left Logo */}
      <div className="absolute top-8 left-8 z-20">
        <Link href="/">
          <Image
            src="/Logo/logo-lit.png"
            alt="BioArtLab Logo"
            width={140}
            height={40}
            className="h-10 w-auto object-contain show-on-light opacity-80 hover:opacity-100 transition-opacity"
          />
          <Image
            src="/Logo/logo-drk.png"
            alt="BioArtLab Logo"
            width={140}
            height={40}
            className="h-10 w-auto object-contain show-on-dark opacity-80 hover:opacity-100 transition-opacity"
          />
        </Link>
      </div>

      {/* The Brutalist Form Container */}
      <div 
        className={styles.loginContainer}
        onClick={() => setIsCardOpen(true)}
      >
        <div className={`${styles.loginCard} ${isFormActive ? styles.forceOpen : ""}`}>
          
          <div className={styles.loginTitle}>
            <span className={styles.loginText}>Access Lab</span>
          </div>
          
          <div className={styles.loginForm}>
            {step === "email" ? (
              <div className="w-full h-full flex flex-col justify-center">
                <h2 className="text-xl font-bold text-black mb-4 uppercase tracking-wider text-center">
                  BioArtLab Auth
                </h2>
                
                {error && (
                  <div className="mb-4 p-2 bg-red-100 border-2 border-red-500 text-red-700 text-xs font-bold text-center">
                    {error}
                  </div>
                )}

                <button 
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className={styles.googleBtn}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  GOOGLE
                </button>

                <div className="flex items-center my-4 gap-2 opacity-50">
                  <div className="h-0.5 bg-black flex-1" />
                  <span className="text-black font-bold text-xs uppercase">OR</span>
                  <div className="h-0.5 bg-black flex-1" />
                </div>

                <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
                  <div className={styles.inputGroup}>
                    <input
                      required
                      placeholder="ENTER WORK EMAIL"
                      className={styles.loginInput}
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <button 
                    className={styles.loginBtn} 
                    type="submit"
                    disabled={loading || !email}
                  >
                    {loading ? "SENDING..." : "ENTER ZONE"}
                  </button>
                </form>
              </div>
            ) : (
              <div className="w-full h-full flex flex-col justify-center">
                <button 
                  onClick={() => setStep("email")}
                  className="mb-4 flex items-center gap-1 text-xs font-bold text-black uppercase hover:opacity-70 transition-opacity"
                >
                  <ArrowLeft size={14} /> BACK
                </button>
                
                <h2 className="text-xl font-bold text-black mb-1 uppercase tracking-wider text-center">
                  Verify Code
                </h2>
                <p className="text-xs font-bold text-black/70 mb-6 text-center">
                  Sent to {email}
                </p>

                {error && (
                  <div className="mb-4 p-2 bg-red-100 border-2 border-red-500 text-red-700 text-xs font-bold text-center">
                    {error}
                  </div>
                )}

                <form onSubmit={handleVerifyOtp} className="flex flex-col gap-6">
                  <div className={styles.otpContainer}>
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => {
                          otpRefs.current[index] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        onPaste={handleOtpPaste}
                        className={styles.otpInput}
                      />
                    ))}
                  </div>

                  <button 
                    className={styles.loginBtn} 
                    type="submit"
                    disabled={loading || otp.join("").length !== 6}
                  >
                    {loading ? "VERIFYING..." : "ACCESS GRANTED"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
