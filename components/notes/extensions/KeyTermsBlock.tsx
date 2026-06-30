import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer, NodeViewWrapper } from "@tiptap/react";
import { Tag, Plus, Trash2 } from "lucide-react";

export const KeyTermsExtension = Node.create({
  name: "keyTerms",
  group: "block",
  atom: true, // Treated as a single node in the document

  addAttributes() {
    return {
      terms: {
        default: [{ term: "", definition: "" }],
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="key-terms"]',
        getAttrs: (dom) => {
          const termsAttr = dom.getAttribute("data-terms");
          if (termsAttr) {
            try {
              return { terms: JSON.parse(termsAttr) };
            } catch (e) {}
          }
          return { terms: [] };
        },
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "key-terms",
        "data-terms": JSON.stringify(HTMLAttributes.terms || []),
      }),
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(KeyTermsNodeView);
  },
});

function KeyTermsNodeView(props: any) {
  const { node, updateAttributes, editor } = props;
  const isEditable = editor.isEditable;
  const terms = node.attrs.terms || [];

  const handleTermChange = (index: number, termValue: string) => {
    const nextTerms = [...terms];
    nextTerms[index] = { ...nextTerms[index], term: termValue };
    updateAttributes({ terms: nextTerms });
  };

  const handleDefChange = (index: number, defValue: string) => {
    const nextTerms = [...terms];
    nextTerms[index] = { ...nextTerms[index], definition: defValue };
    updateAttributes({ terms: nextTerms });
  };

  const addTerm = () => {
    const nextTerms = [...terms, { term: "", definition: "" }];
    updateAttributes({ terms: nextTerms });
  };

  const deleteTerm = (index: number) => {
    const nextTerms = terms.filter((_: any, i: number) => i !== index);
    updateAttributes({ terms: nextTerms });
  };

  if (!isEditable) {
    return (
      <NodeViewWrapper>
        <div className="my-8">
          <p
            className="font-heading font-bold mb-4 flex items-center gap-2 select-none"
            style={{ color: "var(--green-900)", fontSize: "1rem", textTransform: "uppercase", letterSpacing: "0.06em" }}
          >
            <Tag size={14} />
            Key Terms
          </p>
          <dl className="space-y-3">
            {terms.map((t: any, i: number) => (
              <div
                key={i}
                className="flex flex-col sm:flex-row gap-1 sm:gap-3 rounded-xl p-4 border"
                style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
              >
                <dt
                  className="font-semibold flex-shrink-0 w-full sm:w-40 md:w-48"
                  style={{ fontSize: "0.875rem", color: "var(--green-800)" }}
                >
                  {t.term || <span className="italic opacity-40">Untitled Word</span>}
                </dt>
                <dd
                  className="leading-relaxed mt-1 sm:mt-0"
                  style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.7 }}
                >
                  {t.definition || <span className="italic opacity-40">No meaning provided</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </NodeViewWrapper>
    );
  }

  return (
    <NodeViewWrapper className="my-8 pdf-avoid-break">
      <div
        className="p-5 rounded-2xl border transition-all duration-200"
        style={{
          background: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="flex items-center justify-between mb-4 pb-2 border-b select-none" style={{ borderColor: "var(--border-subtle)" }}>
          <div className="font-heading font-bold flex items-center gap-2 text-xs uppercase tracking-wider" style={{ color: "var(--green-800)" }}>
            <Tag size={14} />
            Key Terms
          </div>
          <button
            onClick={addTerm}
            className="no-export flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-md transition-colors"
            style={{ background: "var(--green-100)", color: "var(--green-800)", cursor: "pointer" }}
          >
            <Plus size={12} /> Add Word
          </button>
        </div>

        {terms.length === 0 ? (
          <p className="text-xs italic py-2 text-center" style={{ color: "var(--text-muted)" }}>
            No words defined yet. Click "Add Word" to start.
          </p>
        ) : (
          <div className="space-y-3">
            {terms.map((t: any, i: number) => (
              <div
                key={i}
                className="flex flex-col sm:flex-row gap-3 p-3 rounded-xl border relative group/term"
                style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)" }}
              >
                {/* Word Input */}
                <input
                  type="text"
                  value={t.term}
                  onChange={(e) => handleTermChange(i, e.target.value)}
                  placeholder="Word (e.g. Mitochondria)"
                  className="font-semibold text-sm bg-transparent outline-none border-b sm:border-b-0 sm:border-r pb-1 sm:pb-0 pr-0 sm:pr-3 w-full sm:w-48 md:w-56"
                  style={{ color: "var(--green-800)", borderColor: "var(--border-subtle)" }}
                />

                {/* Meaning Input */}
                <textarea
                  ref={(el) => { if (el) { el.style.height = 'inherit'; el.style.height = `${el.scrollHeight}px`; } }}
                  value={t.definition}
                  onChange={(e) => {
                    handleDefChange(i, e.target.value);
                    e.target.style.height = 'inherit';
                    e.target.style.height = `${e.target.scrollHeight}px`;
                  }}
                  placeholder="Meaning..."
                  rows={1}
                  className="flex-1 text-sm bg-transparent outline-none resize-none overflow-hidden min-h-[24px]"
                  style={{ color: "var(--text-secondary)", lineHeight: 1.6 }}
                />

                {/* Delete button */}
                <button
                  onClick={() => deleteTerm(i)}
                  className="no-export p-1 rounded hover:bg-red-50 hover:text-red-500 transition-all self-end sm:self-center"
                  style={{ color: "var(--text-muted)", cursor: "pointer" }}
                  title="Delete word"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </NodeViewWrapper>
  );
}
