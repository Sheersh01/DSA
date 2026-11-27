import { countProgress } from "../lib/progress";

// The board: every topic with one small square per problem, coloured by status.
// It doubles as navigation: pick a topic, or click a square to jump to that problem.

const cellClass = (q, s) => {
  if (s === "done") return "bg-solved";
  if (s === "revise") return "bg-revise";
  if (q.theory) return "border border-graphite/50 bg-transparent";
  return "bg-cell";
};

const TopicBoard = ({ topics, all, active, status, onSelect, onJump }) => {
  const overall = countProgress(all, status);

  return (
    <nav aria-label="Topics" className="flex flex-col gap-1">
      <button
        type="button"
        onClick={() => onSelect(null)}
        aria-current={active === null ? "page" : undefined}
        className={`flex items-baseline justify-between rounded-md px-3 py-2 text-left text-[15px] ${
          active === null
            ? "bg-sheet font-semibold text-ink shadow-[inset_3px_0_0_var(--color-accent)]"
            : "text-graphite hover:bg-sheet/60 hover:text-ink"
        }`}
      >
        <span>All topics</span>
        <span className="text-sm tabular-nums">
          {overall.solved}/{overall.total}
        </span>
      </button>

      {topics.map(([name, ds]) => {
        const p = countProgress(ds.questions, status);
        const isActive = active === name;
        return (
          <div
            key={name}
            className={`rounded-md px-3 py-2 ${
              isActive
                ? "bg-sheet shadow-[inset_3px_0_0_var(--color-accent)]"
                : "hover:bg-sheet/60"
            }`}
          >
            <button
              type="button"
              onClick={() => onSelect(name)}
              aria-current={isActive ? "page" : undefined}
              className="flex w-full items-baseline justify-between gap-3 text-left text-[15px]"
            >
              <span
                className={
                  isActive ? "font-semibold text-ink" : "text-ink/85"
                }
              >
                {name}
              </span>
              <span className="shrink-0 text-sm tabular-nums text-graphite">
                {p.solved}/{p.total}
              </span>
            </button>
            <div className="mt-1.5 flex flex-wrap gap-[3px]" aria-hidden="true">
              {ds.questions.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  tabIndex={-1}
                  title={q.title}
                  onClick={() => onJump(name, q.id)}
                  className={`size-[7px] rounded-[1.5px] transition-transform hover:scale-150 ${cellClass(
                    q,
                    status[q.id],
                  )}`}
                />
              ))}
            </div>
          </div>
        );
      })}
    </nav>
  );
};

export default TopicBoard;
