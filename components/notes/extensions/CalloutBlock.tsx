import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewContent } from "@tiptap/react";
import { Sparkles } from "lucide-react";

export const CalloutExtension = Node.create({
  name: "callout",
  group: "block",
  content: "block+",
  defining: true,

  addAttributes() {
    return {
      label: {
        default: "Key Insight",
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="callout"]',
        getAttrs: (dom) => {
          return {
            label: dom.getAttribute("data-label") ?? "Key Insight",
          };
        },
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'callout', 'data-label': HTMLAttributes.label ?? 'Key Insight' }), 0];
  },

  addNodeView() {
    return ReactNodeViewRenderer(CalloutNodeView);
  },
});

function CalloutNodeView(props: any) {
  const { node, updateAttributes, editor } = props;
  const label = node.attrs.label ?? "Key Insight";
  const isEditable = editor.isEditable;

  return (
    <NodeViewWrapper className="pdf-avoid-break">
      <div
        className="my-6 rounded-xl border-l-4 p-5"
        style={{
          background: "var(--green-50)",
          borderColor: "var(--green-400)",
          borderLeft: "4px solid var(--green-400)",
        }}
      >
        <div
          contentEditable={false}
          className="font-semibold mb-1.5 flex items-center gap-2 text-sm uppercase tracking-wider select-none"
          style={{ color: "var(--green-800)" }}
        >
          <Sparkles size={14} className="flex-shrink-0" />
          {isEditable ? (
            <textarea
              ref={(el) => { if (el) { el.style.height = 'inherit'; el.style.height = `${el.scrollHeight}px`; } }}
              value={label}
              onChange={(e) => {
                updateAttributes({ label: e.target.value });
                e.target.style.height = 'inherit';
                e.target.style.height = `${e.target.scrollHeight}px`;
              }}
              placeholder="Key Insight"
              rows={1}
              className="bg-transparent border-none outline-none p-0 focus:ring-0 font-semibold text-sm uppercase tracking-wider w-full cursor-text resize-none overflow-hidden flex-1"
              style={{ color: "var(--green-800)", lineHeight: 1.2, minHeight: '20px' }}
            />
          ) : (
            <span>{label}</span>
          )}
        </div>
        <NodeViewContent
          className="leading-relaxed outline-none"
          style={{
            fontSize: "0.9375rem",
            color: "var(--text-secondary)",
            lineHeight: 1.75,
          }}
        />
      </div>
    </NodeViewWrapper>
  );
}
