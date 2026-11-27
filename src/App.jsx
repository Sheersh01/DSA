import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X, Sun, Moon, ChevronDown, ExternalLink } from "lucide-react";

// All topics (Striver A2Z sheet + solved LeetCode), see docs/master_sheet.md
import { dataStructures, idMigrations } from "./data";
import TopicBoard from "./components/TopicBoard";
import QuestionRow from "./components/QuestionRow";
import { countProgress } from "./lib/progress";

const TOPICS = Object.entries(dataStructures);
const ALL_QUESTIONS = TOPICS.flatMap(([, ds]) => ds.questions);

const STATUS_KEY = "dsa-question-status";
const TOPIC_KEY = "dsa-topic";
const THEME_KEY = "dsa-theme";

// Saved progress, with old ids migrated and already-solved problems marked done.
// An explicit entry (even null = "unmarked") always wins over the solved default.
const loadInitialStatus = () => {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(STATUS_KEY)) || {};
  } catch {
    saved = {};
  }

  const status = {};
  const rank = { done: 2, revise: 1 };
  Object.entries(saved).forEach(([key, value]) => {
    const target = idMigrations[key] ?? key;
    const prev = status[target];
    if (prev === undefined || (rank[value] || 0) > (rank[prev] || 0)) {
      status[target] = value;
    }
  });

  ALL_QUESTIONS.forEach((q) => {
    if (q.solved && !(String(q.id) in status)) {
      status[q.id] = "done";
    }
  });
  return status;
};

const loadInitialTopic = () => {
  const saved = localStorage.getItem(TOPIC_KEY);
  return saved && dataStructures[saved] ? saved : null;
};

const STATUS_FILTERS = [
  ["all", "All"],
  ["todo", "To do"],
  ["done", "Solved"],
  ["revise", "Revise"],
];
const SOURCE_FILTERS = [
  ["all", "Everything"],
  ["striver", "Striver's sheet"],
  ["extra", "Extra LeetCode"],
];

const matchesStatus = (q, s, filter) => {
  if (filter === "done") return s === "done";
  if (filter === "revise") return s === "revise";
  if (filter === "todo") return s !== "done" && !q.theory;
  return true;
};

const matchesSource = (q, filter) =>
  filter === "striver" ? q.striver : filter === "extra" ? !q.striver : true;

const matchesQuery = (q, query) =>
  !query ||
  q.title.toLowerCase().includes(query) ||
  (q.striverTitle || "").toLowerCase().includes(query) ||
  String(q.id) === query;

const Segmented = ({ label, options, value, onChange }) => (
  <div role="radiogroup" aria-label={label} className="flex rounded-lg border border-rule bg-sheet p-0.5">
    {options.map(([key, text]) => (
      <button
        key={key}
        type="button"
        role="radio"
        aria-checked={value === key}
        onClick={() => onChange(key)}
        className={`rounded-md px-3 py-1.5 text-sm whitespace-nowrap transition-colors ${
          value === key
            ? "bg-ink font-medium text-paper"
            : "text-graphite hover:text-ink"
        }`}
      >
        {text}
      </button>
    ))}
  </div>
);

const App = () => {
  const [status, setStatus] = useState(loadInitialStatus);
  const [topic, setTopic] = useState(loadInitialTopic); // null = all topics
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [openId, setOpenId] = useState(null);
  const [collapsed, setCollapsed] = useState({});
  const [topicsOpen, setTopicsOpen] = useState(false);
  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme || "light",
  );
  const searchRef = useRef(null);
  const scrollTarget = useRef(null);

  useEffect(() => {
    localStorage.setItem(STATUS_KEY, JSON.stringify(status));
  }, [status]);

  useEffect(() => {
    if (topic) localStorage.setItem(TOPIC_KEY, topic);
    else localStorage.removeItem(TOPIC_KEY);
  }, [topic]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  // "/" focuses search from anywhere, Escape clears it.
  useEffect(() => {
    const onKey = (e) => {
      const typing = ["INPUT", "TEXTAREA"].includes(e.target.tagName);
      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // After jumping from the board, scroll the opened problem into view.
  useEffect(() => {
    if (scrollTarget.current == null) return;
    const el = document.getElementById(`q-${scrollTarget.current}`);
    scrollTarget.current = null;
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [topic, openId]);

  const setQuestionStatus = (id, value) =>
    setStatus((prev) => ({ ...prev, [id]: value }));

  const selectTopic = (name) => {
    setTopic(name);
    setOpenId(null);
    setTopicsOpen(false);
    window.scrollTo({ top: 0 });
  };

  const jumpTo = (name, id) => {
    setTopic(name);
    setQuery("");
    setStatusFilter("all");
    setSourceFilter("all");
    setOpenId(id);
    setTopicsOpen(false);
    scrollTarget.current = id;
  };

  const scope = topic ? dataStructures[topic].questions : ALL_QUESTIONS;
  const progress = countProgress(scope, status);
  const nextUp = scope.find(
    (q) => q.striver && !q.theory && status[q.id] !== "done",
  );

  // Groups: Striver's sub-steps inside a topic, or topics when showing everything.
  const q = query.trim().toLowerCase();
  const groups = useMemo(() => {
    const source = topic
      ? dataStructures[topic].categories.map((cat) => ({
          key: `${topic}/${cat}`,
          title: cat,
          questions: dataStructures[topic].questions.filter(
            (x) => x.category === cat,
          ),
        }))
      : TOPICS.map(([name, ds]) => ({
          key: name,
          title: name,
          questions: ds.questions,
        }));
    return source.map((g) => ({
      ...g,
      progress: countProgress(g.questions, status),
      visible: g.questions.filter(
        (x) =>
          matchesSource(x, sourceFilter) &&
          matchesStatus(x, status[x.id], statusFilter) &&
          matchesQuery(x, q),
      ),
    }));
  }, [topic, status, sourceFilter, statusFilter, q]);

  const shown = groups.reduce((n, g) => n + g.visible.length, 0);
  const filtering = q || statusFilter !== "all" || sourceFilter !== "all";
  const pct = progress.total ? Math.round((progress.solved / progress.total) * 100) : 0;

  const board = (
    <TopicBoard
      topics={TOPICS}
      all={ALL_QUESTIONS}
      active={topic}
      status={status}
      onSelect={selectTopic}
      onJump={jumpTo}
    />
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[19rem_1fr]">
      {/* Sidebar: the board (desktop) */}
      <aside className="hidden border-r border-rule lg:block">
        <div className="sticky top-0 flex h-screen flex-col">
          <div className="flex items-center justify-between px-6 pt-6 pb-4">
            <p className="font-display text-xl font-bold tracking-tight">DSA Sheet</p>
            <ThemeToggle theme={theme} setTheme={setTheme} />
          </div>
          <div className="flex-1 overflow-y-auto px-3 pb-6">{board}</div>
        </div>
      </aside>

      <main className="min-w-0">
        {/* Mobile top bar with the board in a drawer */}
        <div className="flex items-center justify-between border-b border-rule px-4 py-3 lg:hidden">
          <p className="font-display text-lg font-bold tracking-tight">DSA Sheet</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTopicsOpen((v) => !v)}
              aria-expanded={topicsOpen}
              className="flex items-center gap-1.5 rounded-lg border border-rule bg-sheet px-3 py-1.5 text-sm"
            >
              Topics
              <ChevronDown className={`size-4 transition-transform ${topicsOpen ? "rotate-180" : ""}`} />
            </button>
            <ThemeToggle theme={theme} setTheme={setTheme} />
          </div>
        </div>
        {topicsOpen && <div className="border-b border-rule px-2 py-3 lg:hidden">{board}</div>}

        <div className="mx-auto max-w-4xl px-4 pt-8 pb-24 sm:px-8 lg:pt-12">
          {/* Topic header */}
          <header>
            <h1 className="font-display text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl">
              {topic || "All topics"}
            </h1>
            <p className="mt-3 text-[17px] text-graphite">
              <span className="font-semibold text-ink tabular-nums">{progress.solved}</span> of{" "}
              <span className="tabular-nums">{progress.total}</span> problems solved ({pct}%).{" "}
              {progress.striverLeft > 0
                ? `${progress.striverLeft} left on Striver's sheet.`
                : "Striver's sheet is complete here."}
            </p>
            <div
              className="mt-4 h-1.5 overflow-hidden rounded-full bg-cell"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Problems solved"
            >
              <div className="h-full rounded-full bg-solved transition-[width] duration-500" style={{ width: `${pct}%` }} />
            </div>
          </header>

          {/* Next up on Striver's sheet */}
          {nextUp && (
            <section className="mt-8 flex flex-col gap-4 rounded-xl border border-rule bg-sheet p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-sm text-graphite">
                  Next on Striver's sheet{topic ? "" : ` in ${TOPICS.find(([, ds]) => ds.questions.includes(nextUp))[0]}`}
                </p>
                <p className="mt-0.5 font-display text-xl font-semibold tracking-tight">{nextUp.title}</p>
                <p className="mt-0.5 text-sm text-graphite">{nextUp.category}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                {(nextUp.leetcodeLink || nextUp.gfgLink) && (
                  <a
                    href={nextUp.leetcodeLink || nextUp.gfgLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-sheet hover:opacity-90"
                  >
                    Open problem <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setQuestionStatus(nextUp.id, "done")}
                  className="rounded-lg border border-rule px-4 py-2 text-sm font-medium hover:border-solved hover:text-solved"
                >
                  Mark solved
                </button>
              </div>
            </section>
          )}

          {/* Toolbar */}
          <div className="sticky top-0 z-10 mt-8 bg-paper/95 py-3 backdrop-blur">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-graphite" aria-hidden="true" />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && setQuery("")}
                placeholder="Search by name or LeetCode number"
                aria-label="Search problems"
                className="w-full rounded-lg border border-rule bg-sheet py-2.5 pr-16 pl-9 text-[15px] placeholder:text-graphite/70 focus:border-accent focus:outline-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-graphite hover:text-ink"
                >
                  <X className="size-4" />
                </button>
              ) : (
                <kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded border border-rule px-1.5 text-xs text-graphite">
                  /
                </kbd>
              )}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Segmented label="Status" options={STATUS_FILTERS} value={statusFilter} onChange={setStatusFilter} />
              <Segmented label="Source" options={SOURCE_FILTERS} value={sourceFilter} onChange={setSourceFilter} />
              {filtering && (
                <span className="text-sm text-graphite tabular-nums">
                  {shown} shown
                </span>
              )}
            </div>
          </div>

          {/* Grouped list */}
          <div className="mt-6 space-y-8">
            {groups
              .filter((g) => g.visible.length > 0)
              .map((g) => {
                const isCollapsed = collapsed[g.key] && !filtering;
                return (
                  <section key={g.key} aria-labelledby={`g-${g.key}`}>
                    <button
                      type="button"
                      onClick={() => setCollapsed((c) => ({ ...c, [g.key]: !c[g.key] }))}
                      aria-expanded={!isCollapsed}
                      className="flex w-full items-baseline justify-between gap-4 pb-2 text-left"
                    >
                      <h2 id={`g-${g.key}`} className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight">
                        <ChevronDown className={`size-4 text-graphite transition-transform ${isCollapsed ? "-rotate-90" : ""}`} aria-hidden="true" />
                        {g.title}
                      </h2>
                      <span className="text-sm text-graphite tabular-nums">
                        {g.progress.solved}/{g.progress.total}
                      </span>
                    </button>
                    {!isCollapsed && (
                      <ul className="overflow-hidden rounded-xl border border-rule bg-sheet/50">
                        {g.visible.map((x) => (
                          <QuestionRow
                            key={x.id}
                            question={x}
                            status={status[x.id]}
                            open={openId === x.id}
                            onToggleOpen={(id) => setOpenId((cur) => (cur === id ? null : id))}
                            onSetStatus={setQuestionStatus}
                          />
                        ))}
                      </ul>
                    )}
                  </section>
                );
              })}

            {shown === 0 && (
              <div className="rounded-xl border border-dashed border-rule px-6 py-12 text-center">
                <p className="font-medium">No problems match these filters.</p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setStatusFilter("all");
                    setSourceFilter("all");
                  }}
                  className="mt-3 text-sm font-medium text-accent underline underline-offset-4"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

const ThemeToggle = ({ theme, setTheme }) => (
  <button
    type="button"
    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
    title={theme === "dark" ? "Light theme" : "Dark theme"}
    className="grid size-8 place-items-center rounded-md text-graphite hover:bg-sheet hover:text-ink"
  >
    {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
  </button>
);

export default App;
