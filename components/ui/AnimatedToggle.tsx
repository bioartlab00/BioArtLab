"use client";

export function AnimatedToggle({ checked, onChange }: { checked: boolean, onChange: () => void }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
        .toggle-switch {
          position: relative;
          display: inline-block;
          width: 50px;
          height: 26px;
          cursor: pointer;
        }

        .toggle-switch input[type="checkbox"] {
          display: none;
        }

        .toggle-switch .toggle-switch-background:hover {
          box-shadow: inset 0 0 0 2px #a9b1bf;
          transition: all 0.2s ease-in-out;
        }

        .toggle-switch .toggle-switch-handle:hover {
          transition: all 0.2s ease-in-out;
        }

        .toggle-switch-background {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: var(--border-subtle, #ddd);
          border-radius: 50px;
          box-shadow: inset 0 0 0 2px var(--border-subtle, #ccc);
          transition: background-color 0.3s ease-in-out;
        }

        .toggle-switch-handle {
          position: absolute;
          top: 3px;
          left: 3px;
          width: 20px;
          height: 20px;
          background-color: #fff;
          border-radius: 50%;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
          transition: transform 0.3s ease-in-out;
        }

        .toggle-switch input[type="checkbox"]:checked + .toggle-switch-background {
          background-color: var(--green-500, #12b76a);
          box-shadow: inset 0 0 0 2px var(--green-600, #039855);
        }

        .toggle-switch
          input[type="checkbox"]:checked
          + .toggle-switch-background
          .toggle-switch-handle {
          transform: translateX(24px);
        }
        `
      }} />
      <label className="toggle-switch">
        <input 
          type="checkbox" 
          checked={checked} 
          onChange={onChange} 
        />
        <div className="toggle-switch-background">
          <div className="toggle-switch-handle"></div>
        </div>
      </label>
    </>
  );
}
