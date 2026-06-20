"use client";
import "./UiverseCard.css";
import React from "react";

export function UiverseCard({
  title,
  subtitle,
  timeText,
  topColor,
  bottomColor = "#1C204B",
  icon: Icon,
  emoji,
  onClick,
  isOpenMenu,
  onMenuEnter,
  onMenuLeave,
  menuNode,
}: any) {
  return (
    <div className={`uiverse-card ${isOpenMenu ? 'z-[60]' : 'z-10'}`} onClick={onClick} style={{ '--primary-clr': bottomColor, '--top-clr': topColor } as any}>
      <div className="img-section flex items-center justify-end pr-2 overflow-hidden relative">
        {emoji ? (
          <div className="text-[60px] opacity-80 mt-4 mr-2">{emoji}</div>
        ) : (
          <Icon className="text-white opacity-80 mt-4 mr-2" size={68} strokeWidth={1} />
        )}
      </div>
      <div className="card-desc">
        <div className="card-header">
          <div className="card-title truncate pr-2" title={title}>{title}</div>
          <div className="card-menu relative" onMouseEnter={onMenuEnter} onMouseLeave={onMenuLeave} onClick={(e) => { e.stopPropagation(); onMenuEnter(); }}>
            <div className="dot"></div>
            <div className="dot"></div>
            <div className="dot"></div>
            {isOpenMenu && (
               <div className="absolute top-6 right-0 z-[100]" onClick={(e) => e.stopPropagation()}>
                 {menuNode}
               </div>
            )}
          </div>
        </div>
        <div className="card-time">{timeText}</div>
        <p className="recent">{subtitle}</p>
      </div>
    </div>
  );
}
