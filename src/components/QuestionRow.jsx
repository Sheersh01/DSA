import { Check, RotateCcw, ExternalLink, ChevronRight } from "lucide-react";

const DIFFICULTY_TEXT = {
  Easy: "text-easy",
  Medium: "text-medium",
  Hard: "text-hard",
};

const platformOf = (q) => {
  if (q.theory) return "Theory";
  if (q.leetcodeLink) return `LeetCode ${typeof q.id === "number" ? q.id : ""}`.trim();
  return "GeeksforGeeks";
};

const QuestionRow = ({ question: q, status, open, onToggleOpen, onSetStatus }) => {
  const done = status === "done";
  const revise = status === "revise";
  const link = q.leetcodeLink || q.gfgLink;
  const hasDetails =
    q.note || q.hint || (q.algorithm && q.algorithm.length > 0);

  return (
    <li
      id={`q-${q.id}`}
      className={`scroll-mt-40 border-b border-rule last:border-b-0 ${
        open ? "bg-sheet" : ""
      }`}
    >
      <div className="flex items-start gap-3 px-3 py-3 sm:px-4">
        {/* Solved toggle: the main action on every row */}
        <button
          type="button"
          onClick={() => onSetStatus(q.id, done ? null : "done")}
          aria-pressed={done}
          aria-label={done ? `Mark ${q.title} as not solved` : `Mark ${q.title} as solved`}
          className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors ${
            done
              ? "border-solved bg-solved text-sheet"
              : revise
                ? "border-revise text-revise"
                : "border-graphite/40 text-transparent hover:border-solved hover:text-solved"
          }`}
        >
          {revise && !done ? (
            <RotateCcw className="size-3" strokeWidth={3} />
          ) : (
            <Check className="size-3.5" strokeWidth={3} />
          )}
        </button>

        <button
          type="button"
          onClick={() => onToggleOpen(q.id)}
          aria-expanded={open}
          className="group min-w-0 flex-1 text-left"
        >
          <span className="flex items-start gap-1.5">
            <span
              className={`text-[15px] leading-snug font-medium ${
                done ? "text-graphite" : "text-ink"
              } group-hover:text-accent`}
            >
              {q.title}
              {q.premium && (
                <span className="ml-1.5 text-xs" title="LeetCode Premium" aria-label="LeetCode Premium">
                  🔒
                </span>
              )}
            </span>
            <ChevronRight
              className={`mt-0.5 size-4 shrink-0 text-graphite/60 transition-transform ${
                open ? "rotate-90" : ""
              }`}
              aria-hidden="true"
            />
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-graphite">
            <span>{platformOf(q)}</span>
            {q.difficulty && (
              <span className={`font-medium ${DIFFICULTY_TEXT[q.difficulty]}`}>
                {q.difficulty}
              </span>
            )}
            {q.striver && <span>Striver {q.level ? q.level.toLowerCase() : ""}</span>}
            {q.striverTitle && (
              <span className="italic">“{q.striverTitle}”</span>
            )}
            {q.pattern && (
              <span className="rounded bg-paper px-1.5 py-px">{q.pattern}</span>
            )}
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onSetStatus(q.id, revise ? null : "revise")}
            aria-pressed={revise}
            title={revise ? "Remove from revision" : "Mark for revision"}
            aria-label={revise ? `Remove ${q.title} from revision` : `Mark ${q.title} for revision`}
            className={`grid size-8 place-items-center rounded-md transition-colors ${
              revise
                ? "bg-revise-soft text-revise"
                : "text-graphite/70 hover:bg-paper hover:text-ink"
            }`}
          >
            <RotateCcw className="size-4" />
          </button>
          {link ? (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              title={q.leetcodeLink ? "Open on LeetCode" : "Open on GeeksforGeeks"}
              aria-label={`Open ${q.title} on ${q.leetcodeLink ? "LeetCode" : "GeeksforGeeks"}`}
              className="grid size-8 place-items-center rounded-md text-graphite/70 transition-colors hover:bg-accent-soft hover:text-accent"
            >
              <ExternalLink className="size-4" />
            </a>
          ) : (
            <span className="size-8" aria-hidden="true" />
          )}
        </div>
      </div>

      {open && (
        <div className="unfold space-y-4 px-3 pb-5 pl-12 sm:px-4 sm:pl-[3.25rem]">
          {link && (
            <p className="text-sm">
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
              >
                {q.leetcodeLink
                  ? `Solve on LeetCode`
                  : `Solve “${q.gfgTitle || q.title}” on GeeksforGeeks`}
              </a>
            </p>
          )}

          {q.note && <Detail label="Note">{q.note}</Detail>}
          {q.hint && <Detail label="Hint">{q.hint}</Detail>}

          {q.algorithm && q.algorithm.length > 0 && (
            <div>
              <h4 className="mb-1.5 text-sm font-semibold text-ink">Approach</h4>
              <pre className="max-w-3xl overflow-x-auto border-l-2 border-accent/40 py-1 pl-4 font-mono text-[13px] leading-relaxed whitespace-pre-wrap text-ink/85">
                {q.algorithm.join("\n")}
              </pre>
            </div>
          )}

          {!hasDetails && (
            <p className="text-sm text-graphite">
              No notes yet. Add a hint or approach to this problem in{" "}
              <code className="font-mono text-[13px]">src/data</code> once you
              solve it.
            </p>
          )}
        </div>
      )}
    </li>
  );
};

const Detail = ({ label, children }) => (
  <div className="max-w-3xl">
    <h4 className="mb-1 text-sm font-semibold text-ink">{label}</h4>
    <p className="text-[15px] leading-relaxed text-ink/85">{children}</p>
  </div>
);

export default QuestionRow;
