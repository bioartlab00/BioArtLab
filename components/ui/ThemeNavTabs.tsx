"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import styles from "./ThemeNavTabs.module.css";

export function ThemeNavTabs() {
  const pathname = usePathname();
  const router = useRouter();
  const [isDark, setIsDark] = useState(false);

  // Sync initial theme on mount
  useEffect(() => {
    if (document.documentElement.classList.contains("dark")) {
      setIsDark(true);
    }
  }, []);

  const handleThemeToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setIsDark(checked);
    if (checked) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  const handleNav = (path: string) => {
    router.push(path);
  };

  const isHome = pathname === "/";
  const isFeatures = pathname === "/features";
  const isJobs = pathname === "/jobs";
  const isNotes = pathname.startsWith("/notes");
  const isExplore = pathname.startsWith("/explore");

  return (
    <div className="flex items-center">
      <input
        className={`${styles.mode} hidden`}
        id="theme-mode"
        type="checkbox"
        checked={isDark}
        onChange={handleThemeToggle}
      />
      <div className={styles.container}>
        <div className={styles.wrap}>
          {/* Hidden "home" radio — checked on "/" to slide the indicator off-screen */}
          <input
            className={`${styles["rd-0"]} hidden`}
            name="radio"
            id="rd-0"
            type="radio"
            checked={isHome}
            onChange={() => handleNav("/")}
          />

          <input
            className={`${styles["rd-1"]} hidden`}
            name="radio"
            id="rd-1"
            type="radio"
            checked={isFeatures}
            onChange={() => handleNav("/features")}
          />
          <label style={{ "--index": 0 } as React.CSSProperties} className={styles.label} htmlFor="rd-1">
            <span>Features</span>
          </label>

          <input
            className={`${styles["rd-2"]} hidden`}
            name="radio"
            id="rd-2"
            type="radio"
            checked={isJobs}
            onChange={() => handleNav("/jobs")}
          />
          <label style={{ "--index": 1 } as React.CSSProperties} className={styles.label} htmlFor="rd-2">
            <span>Jobs</span>
          </label>

          <input
            className={`${styles["rd-3"]} hidden`}
            name="radio"
            id="rd-3"
            type="radio"
            checked={isNotes}
            onChange={() => handleNav("/notes")}
          />
          <label style={{ "--index": 2 } as React.CSSProperties} className={styles.label} htmlFor="rd-3">
            <span>Notes</span>
          </label>

          <input
            className={`${styles["rd-4"]} hidden`}
            name="radio"
            id="rd-4"
            type="radio"
            checked={isExplore}
            onChange={() => handleNav("/explore")}
          />
          <label style={{ "--index": 3 } as React.CSSProperties} className={styles.label} htmlFor="rd-4">
            <span>Explore</span>
          </label>

          <div className={styles.bar}></div>
          <div className={styles.slidebar}></div>

          <label htmlFor="theme-mode" className={styles.theme}>
            <span className={styles.dark}>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" strokeWidth="0" width="20" height="20">
                <path d="m4.8.69c0-.38-.31-.69-.69-.69s-.69.31-.69.69v1.03h-1.03c-.38,0-.69.31-.69.69s.31.69.69.69h1.03v1.03c0,.38.31.69.69.69s.69-.31.69-.69v-1.03h1.03c.38,0,.69-.31.69-.69s-.31-.69-.69-.69h-1.03V.69Zm5.14,5.14c0-.38-.31-.69-.69-.69s-.69.31-.69.69v1.03h-1.03c-.38,0-.69.31-.69.69s.31.69.69.69h1.03v1.03c0,.38.31.69.69.69s.69-.31.69-.69v-1.03h1.03c.38,0,.69-.31.69-.69s-.31-.69-.69-.69h-1.03v-1.03Zm-6.86,5.14c0-.38-.31-.69-.69-.69s-.69.31-.69.69v1.03H.69c-.38,0-.69.31-.69.69s.31.69.69.69h1.03v1.03c0,.38.31.69.69.69s.69-.31.69-.69v-1.03h1.03c.38,0,.69-.31.69-.69s-.31-.69-.69-.69h-1.03v-1.03ZM14.47,1.51l-.51-.07c-.37-.04-.58.38-.37.69.24.35.46.71.67,1.08.86,1.59,1.35,3.42,1.35,5.36,0,5.61-4.08,10.26-9.43,11.16-.41.07-.84.12-1.27.14-.37.02-.57.45-.31.71.12.12.24.24.36.35l.12.11.45.39.32.25.21.15.32.22.3.2c.21.13.42.25.64.37l.45.23.45.2.52.21.42.15c.23.08.46.14.7.21.18.05.36.09.54.13.22.04.43.08.65.12l.54.07.46.04c.22.01.44.02.66.02,6.25,0,11.31-5.07,11.31-11.31,0-.43-.02-.85-.07-1.27l-.06-.48c-.06-.38-.14-.76-.23-1.13-.12-.44-.26-.88-.43-1.3l-.19-.46-.13-.28-.13-.26c-.27-.53-.58-1.03-.93-1.51l-.26-.34-.34-.41-.28-.31-.2-.21-.28-.27-.38-.34-.55-.45-.42-.3-.5-.33-.55-.32-.56-.28-.19-.09-.41-.17-.47-.18-.43-.14-.56-.15-.45-.1-.5-.09Zm3.19,7.4c0-1.76-.35-3.43-.98-4.96,3.31,1.52,5.61,4.86,5.61,8.73,0,5.3-4.3,9.6-9.6,9.6-1.49,0-2.89-.34-4.15-.94,2.5-.79,4.67-2.3,6.27-4.3.23.32.61.53,1.04.53.71,0,1.29-.58,1.29-1.29,0-.61-.43-1.12-1-1.25.11-.2.21-.4.3-.61.33.2.71.32,1.13.32,1.18,0,2.14-.96,2.14-2.14s-.96-2.14-2.14-2.14c.06-.51.09-1.02.09-1.54Z" fill="currentColor"></path>
              </svg>
            </span>
            <span className={styles.light}>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 47.5 47.5" width="20" height="20">
                <g fill="#ffac33" transform="matrix(1.25 0 0 -1.25 0 47.5)">
                  <path d="M17 35s0 2 2 2 2-2 2-2v-2s0-2-2-2-2 2-2 2v2zM35 21s2 0 2-2-2-2-2-2h-2s-2 0-2 2 2 2 2 2h2zM5 21s2 0 2-2-2-2-2-2H3s-2 0-2 2 2 2 2 2h2zM10.121 29.706s1.414-1.414 0-2.828-2.828 0-2.828 0l-1.415 1.414s-1.414 1.414 0 2.829c1.415 1.414 2.829 0 2.829 0l1.414-1.415ZM31.121 8.707s1.414-1.414 0-2.828-2.828 0-2.828 0l-1.414 1.414s-1.414 1.414 0 2.828 2.828 0 2.828 0l1.414-1.414ZM30.708 26.879s-1.414-1.414-2.828 0 0 2.828 0 2.828l1.414 1.414s1.414 1.414 2.828 0 0-2.828 0-2.828l-1.414-1.414ZM9.708 5.879s-1.414-1.414-2.828 0 0 2.828 0 2.828l1.414 1.414s1.414 1.414 2.828 0 0-2.828 0-2.828L9.708 5.879ZM17 5s0 2 2 2 2-2 2-2V3s0-2-2-2-2 2-2 2v2zM29 19c0 5.523-4.478 10-10 10-5.523 0-10-4.477-10-10 0-5.522 4.477-10 10-10 5.522 0 10 4.478 10 10"></path>
                </g>
              </svg>
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
