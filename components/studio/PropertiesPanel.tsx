"use client";

import { useStudioStore } from "@/store/studio";
import {
  Trash2,
  BringToFront,
  SendToBack,
  ChevronUp,
  ChevronDown,
  AlignCenter
} from "lucide-react";

function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
        {label}
      </label>
      <div className="flex items-center gap-2">
        <div className="relative w-8 h-8 flex-shrink-0">
          <input
            type="color"
            value={value === "transparent" ? "#ffffff" : value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div
            className="w-full h-full rounded-lg border-2 cursor-pointer"
            style={{
              background: value === "transparent" ? "repeating-conic-gradient(#ccc 0% 25%, white 0% 50%) 0 0 / 10px 10px" : value,
              borderColor: "var(--border-subtle)",
            }}
          />
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 text-xs px-2 py-1.5 rounded-lg border outline-none font-mono"
          style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
        />
        <button
          onClick={() => onChange("transparent")}
          className="text-[10px] px-1.5 py-1 rounded border transition-colors hover:bg-[var(--bg-sunken)]"
          style={{ color: "var(--text-muted)", borderColor: "var(--border-subtle)" }}
          title="Set transparent"
        >
          ∅
        </button>
      </div>
    </div>
  );
}

function SliderInput({ label, value, min, max, step, onChange, displaySuffix }: {
  label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; displaySuffix?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <label className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
          {label}
        </label>
        <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
          {typeof value === "number" ? (displaySuffix === "%" ? Math.round(value * 100) : value) : value}{displaySuffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-[var(--green-600)]"
        style={{ height: "4px" }}
      />
    </div>
  );
}

export function PropertiesPanel() {
  const {
    shapes,
    selectedShapeId,
    updateShape,
    deleteShape,
    bringForward,
    sendBackward,
    bringToFront,
    sendToBack,
    pushHistory,
  } = useStudioStore();

  const shape = shapes.find((s) => s.id === selectedShapeId);

  const update = (patch: Parameters<typeof updateShape>[1]) => {
    if (!shape) return;
    updateShape(shape.id, patch);
  };

  const handleDelete = () => {
    if (!shape) return;
    pushHistory();
    deleteShape(shape.id);
  };

  return (
    <aside
      className="flex flex-col w-[220px] border-l flex-shrink-0 overflow-hidden"
      style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
    >
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b flex-shrink-0" style={{ borderColor: "var(--border-subtle)" }}>
        <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
          Properties
        </p>
      </div>

      {!shape ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6 text-center">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ background: "var(--bg-sunken)" }}
          >
            <AlignCenter size={22} style={{ color: "var(--text-muted)" }} />
          </div>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Select a shape on the canvas to edit its properties
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-5">

          {/* Shape type badge */}
          <div className="flex items-center gap-2">
            <span
              className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md"
              style={{ background: "var(--green-100)", color: "var(--green-800)" }}
            >
              {shape.type}
            </span>
            <span className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
              {shape.id.slice(0, 8)}...
            </span>
          </div>

          {/* Fill Color */}
          <ColorInput
            label="Fill Color"
            value={shape.fill}
            onChange={(v) => update({ fill: v })}
          />

          {/* Stroke Color */}
          <ColorInput
            label="Stroke Color"
            value={shape.stroke}
            onChange={(v) => update({ stroke: v })}
          />

          {/* Stroke Width */}
          <SliderInput
            label="Stroke Width"
            value={shape.strokeWidth}
            min={0}
            max={20}
            step={0.5}
            onChange={(v) => update({ strokeWidth: v })}
          />

          {/* Opacity */}
          <SliderInput
            label="Opacity"
            value={shape.opacity}
            min={0}
            max={1}
            step={0.01}
            onChange={(v) => update({ opacity: v })}
            displaySuffix="%"
          />

          {/* Text properties */}
          {shape.type === "text" && (
            <>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                  Text Content
                </label>
                <textarea
                  value={shape.text ?? ""}
                  onChange={(e) => update({ text: e.target.value })}
                  rows={2}
                  className="text-sm px-3 py-2 rounded-lg border outline-none resize-none"
                  style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                />
              </div>
              <SliderInput
                label="Font Size"
                value={shape.fontSize ?? 18}
                min={8}
                max={72}
                step={1}
                onChange={(v) => update({ fontSize: v })}
              />
            </>
          )}

          <div className="h-px" style={{ background: "var(--border-subtle)" }} />

          {/* Size display */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "W", key: "width" as const },
              { label: "H", key: "height" as const },
            ].map(({ label, key }) => (
              <div key={key} className="flex flex-col gap-1">
                <label className="text-[10px] font-bold" style={{ color: "var(--text-muted)" }}>{label}</label>
                <input
                  type="number"
                  value={Math.round(shape[key])}
                  onChange={(e) => update({ [key]: parseInt(e.target.value, 10) || 10 })}
                  className="text-xs px-2 py-1.5 rounded-lg border outline-none text-center"
                  style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                />
              </div>
            ))}
          </div>

          {/* Rotation */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold" style={{ color: "var(--text-muted)" }}>Rotation (°)</label>
            <input
              type="number"
              value={Math.round(shape.rotation)}
              onChange={(e) => update({ rotation: parseInt(e.target.value, 10) || 0 })}
              className="text-xs px-2 py-1.5 rounded-lg border outline-none text-center"
              style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
            />
          </div>

          <div className="h-px" style={{ background: "var(--border-subtle)" }} />

          {/* Layer Order */}
          <div className="flex flex-col gap-2">
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
              Layer Order
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { label: "Bring to Front", icon: BringToFront, action: () => bringToFront(shape.id) },
                { label: "Send to Back",   icon: SendToBack,   action: () => sendToBack(shape.id) },
                { label: "Bring Forward",  icon: ChevronUp,    action: () => bringForward(shape.id) },
                { label: "Send Backward",  icon: ChevronDown,  action: () => sendBackward(shape.id) },
              ].map(({ label, icon: Icon, action }) => (
                <button
                  key={label}
                  onClick={action}
                  title={label}
                  className="flex items-center justify-center gap-1.5 py-2 px-2 text-[10px] font-semibold rounded-lg border transition-all hover:bg-[var(--bg-sunken)] hover:border-[var(--border-muted)]"
                  style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)" }}
                >
                  <Icon size={13} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-px" style={{ background: "var(--border-subtle)" }} />

          {/* Delete */}
          <button
            onClick={handleDelete}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold border transition-all hover:bg-red-50 hover:text-red-600 hover:border-red-200"
            style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)" }}
          >
            <Trash2 size={15} />
            Delete Shape
          </button>
        </div>
      )}
    </aside>
  );
}
