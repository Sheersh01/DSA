// Progress counts for a list of questions. Theory items are not problems, so they are left out.
export const countProgress = (questions, status) => {
  const problems = questions.filter((q) => !q.theory);
  const solved = problems.filter((q) => status[q.id] === "done").length;
  const striverLeft = problems.filter(
    (q) => q.striver && status[q.id] !== "done",
  ).length;
  return { total: problems.length, solved, striverLeft };
};
