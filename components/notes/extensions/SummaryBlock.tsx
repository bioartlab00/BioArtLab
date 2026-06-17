import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewContent } from "@tiptap/react";
import { BookOpen } from "lucide-react";

export const SummaryExtension = Node.create({
  name: "summary",
  group: "block",
  content: "inline*",
  defining: true,

  parseHTML() {
    return [
      {
        tag: 'div[data-type="summary"]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'summary' }), 0];
  },

  addNodeView() {
    return ReactNodeViewRenderer(SummaryNodeView);
  },
});

function SummaryNodeView(props: any) {
  return (
    <NodeViewWrapper>
      <div
        className="my-8 rounded-2xl p-6 border"
        style={{
          background: "var(--green-900)",
          borderColor: "var(--green-800)",
        }}
      >
        <div
          contentEditable={false}
          className="font-heading font-bold mb-3 flex items-center gap-2 select-none"
          style={{ color: "var(--green-200)", fontSize: "0.875rem", textTransform: "uppercase", letterSpacing: "0.08em" }}
        >
          <BookOpen size={14} />
          Summary
        </div>
        <NodeViewContent
          className="leading-relaxed outline-none"
          style={{
            fontSize: "0.9375rem",
            color: "var(--text-inverse)",
            lineHeight: 1.8,
            opacity: 0.92,
          }}
        />
      </div>
    </NodeViewWrapper>
  );
}
