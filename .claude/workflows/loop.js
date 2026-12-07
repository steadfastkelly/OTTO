export const meta = {
  name: 'loop',
  description: 'Otto loop: plan, build, review cold, fix, remember, until the recipe checks pass or the round limit, then commit and push to the working branch',
  whenToUse: 'Run any recipe in loops/recipes/ (page-build, tile-render, copy). Args: {recipe, goal, target?, rounds?}',
  phases: [
    { title: 'Plan', detail: 'loop-planner reads the recipe and memory, writes steps and checks' },
    { title: 'Build', detail: 'loop-builder fixes the last findings, then follows the plan' },
    { title: 'Review', detail: 'loop-reviewer runs every check cold' },
    { title: 'Remember', detail: 'loop-scribe updates loops/memory/<recipe>.md' },
    { title: 'Ship', detail: 'commit and push to the working branch. No PR, no merge' },
  ],
}

/* How a loop works (loops/README.md has the long version):
   goal + "done when" checks (the recipe) -> plan -> build -> review cold -> remember -> fix ... -> push.
   It stops when the reviewer says every check passes with evidence, or at the round limit (3 by default, 5 at most).
   It ends at one commit pushed to claude/bold-gauss-82b895. It never opens a PR, merges or deploys. */

const A = typeof args === 'string' ? { recipe: args } : (args || {})
if (!A.recipe) throw new Error('Give a recipe: {recipe: "page-build", goal: "..."}. Recipes are in loops/recipes/.')
const RECIPE = `loops/recipes/${A.recipe}.md`
const MEMORY = `loops/memory/${A.recipe}.md`
const GOAL = A.goal || '(the goal in the recipe)'
const TARGET = A.target ? `Target: ${A.target}.` : ''
const MAX = Math.max(1, Math.min(A.rounds || 3, 5))

if (A.dryRun) return { recipe: RECIPE, memory: MEMORY, goal: GOAL, rounds: MAX, note: 'Dry run: nothing planned, built or changed.' }

// Use the repo's named roles when they are registered; otherwise the default agent with the same brief
async function role(type, prompt, opts) {
  try { return await agent(prompt, { ...opts, agentType: type }) }
  catch (e) { log(`${type} is not registered here, so the default agent takes the role`); return agent(`You are acting as ${type}. Read .claude/agents/${type}.md and follow it exactly.\n\n${prompt}`, opts) }
}

const PLAN = {
  type: 'object',
  properties: {
    mode: { type: 'string', enum: ['build', 'report'] },
    goal: { type: 'string', description: 'The goal restated in one or two sentences, with the target' },
    blocked: { type: 'string', description: 'Empty if the loop can proceed. Otherwise exactly what only the owner can supply' },
    steps: { type: 'array', items: { type: 'string' } },
    files: { type: 'array', items: { type: 'string' } },
    checks: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, check: { type: 'string' }, command: { type: 'string' } }, required: ['id', 'check'] } },
    risks: { type: 'array', items: { type: 'string' } },
  },
  required: ['mode', 'goal', 'blocked', 'steps', 'files', 'checks', 'risks'],
}
const VERDICT = {
  type: 'object',
  properties: {
    met: { type: 'boolean' },
    results: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, pass: { type: 'boolean' }, evidence: { type: 'string' } }, required: ['id', 'pass', 'evidence'] } },
    failures: { type: 'array', items: { type: 'object', properties: { what: { type: 'string' }, where: { type: 'string' }, fix: { type: 'string' } }, required: ['what', 'where', 'fix'] } },
    regressions: { type: 'array', items: { type: 'string' } },
  },
  required: ['met', 'results', 'failures', 'regressions'],
}

phase('Plan')
const plan = await role('loop-planner',
  `Plan a loop run in this repo.\nRecipe: ${RECIPE} (read it whole).\nMemory: ${MEMORY} (read it whole; create nothing).\nGoal: ${GOAL}\n${TARGET}\n` +
  `Return the steps, the exact files, and the recipe's "Done when" checks filled in for this goal, each with the command to run if it has one. ` +
  `Set mode from the recipe. If anything needs a fact or approval only the owner has, put it in blocked.`,
  { label: 'plan', phase: 'Plan', schema: PLAN })
if (!plan) throw new Error('The planner did not return a plan.')
if (plan.blocked && plan.blocked.trim()) { log(`Blocked: ${plan.blocked}`); return { status: 'blocked', blocked: plan.blocked, plan } }
log(`Plan: ${plan.steps.length} steps, ${plan.checks.length} checks, ${plan.files.length} files, up to ${MAX} rounds`)

const checksText = plan.checks.map(c => `- [${c.id}] ${c.check}${c.command ? `\n  run: ${c.command}` : ''}`).join('\n')
let verdict = null, round = 0
const history = []

while (round < MAX) {
  round++
  phase('Build')
  const fixes = verdict ? verdict.failures.map(f => `- ${f.what} (${f.where}). Fix: ${f.fix}`).concat(verdict.regressions.map(r => `- Regression: ${r}`)).join('\n') : 'None yet. This is round 1.'
  const built = await role('loop-builder',
    `Round ${round} of ${MAX} of the ${A.recipe} loop.\nRecipe: ${RECIPE}. Memory: ${MEMORY} (read "Works" and "Watch for" first).\n` +
    `Goal: ${plan.goal}\nMode: ${plan.mode}${plan.mode === 'report' ? ' (write only the report and nothing else)' : ''}\n` +
    `Steps:\n${plan.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\nFiles: ${plan.files.join(', ')}\n` +
    `Reviewer findings to fix first:\n${fixes}\n` +
    `Checks the reviewer will run:\n${checksText}\n` +
    `Run the checks yourself before handing back. Do not commit, push or open a PR.`,
    { label: `build r${round}`, phase: 'Build' })

  phase('Review')
  verdict = await role('loop-reviewer',
    `Review round ${round} of the ${A.recipe} loop, cold. You have not seen the builder's reasoning, on purpose.\n` +
    `Goal: ${plan.goal}\nRecipe: ${RECIPE}. Memory: ${MEMORY} (every line under "Works" must still hold).\n` +
    `Files the plan allows: ${plan.files.join(', ')}\n` +
    `Run git status and git diff, then run every check, quoting the output that decides it:\n${checksText}\n` +
    `met is true only if every check passes with evidence and nothing regressed.`,
    { label: `review r${round}`, phase: 'Review', schema: VERDICT })
  if (!verdict) { log('The reviewer did not return a verdict; stopping.'); break }
  const failed = verdict.results.filter(r => !r.pass).length
  history.push({ round, met: verdict.met, failed, failures: verdict.failures.map(f => f.what), regressions: verdict.regressions })
  log(`Round ${round}: ${verdict.met ? 'goal met' : `${failed} check(s) failing, ${verdict.regressions.length} regression(s)`}`)

  phase('Remember')
  await role('loop-scribe',
    `Update ${MEMORY} after round ${round} of the ${A.recipe} loop (create it from loops/memory/TEMPLATE.md if missing).\n` +
    `Goal: ${plan.goal}\nVerdict: ${verdict.met ? 'met' : 'not met'}\n` +
    `Check results:\n${verdict.results.map(r => `- [${r.id}] ${r.pass ? 'pass' : 'FAIL'}: ${r.evidence}`).join('\n')}\n` +
    `Failures:\n${verdict.failures.map(f => `- ${f.what} at ${f.where}`).join('\n') || 'none'}\n` +
    `Regressions:\n${verdict.regressions.join('\n') || 'none'}\n` +
    `Builder's account of this round (for "Tried and failed" only; trust the verdict over it):\n${typeof built === 'string' ? built.slice(0, 3000) : ''}`,
    { label: `remember r${round}`, phase: 'Remember', effort: 'low' })

  if (verdict.met) break
}

phase('Ship')
const met = !!(verdict && verdict.met)
const evidence = verdict ? verdict.results.map(r => `| ${r.id} | ${r.pass ? 'Pass' : 'Fail'} | ${r.evidence.replace(/\|/g, '/').replace(/\n/g, ' ').slice(0, 220)} |`).join('\n') : ''
const shipped = await role('loop-builder',
  `Ship the ${A.recipe} loop. You are running its ship step, so committing and pushing are allowed now. Pull requests and merging are not.\n` +
  `1. Stay on the current branch. It must be claude/bold-gauss-82b895. If it is main or anything else, stop and say so.\n` +
  `2. Stage only the files this loop changed (git status) plus ${MEMORY}. Commit with a plain message describing the change${met ? '' : ', starting "[Stopped at round limit]"'}; end it with any commit trailer the session requires.\n` +
  `3. Push with git push -u origin claude/bold-gauss-82b895, retrying up to 4 times on network errors.\n` +
  `4. Never open a pull request, never merge, never force-push, never push to main, never publish or deploy.\n` +
  `Return the commit hash and this report:\n- the goal: ${plan.goal}\n- ${met ? `goal met in round ${round}` : `stopped after ${round} rounds without meeting the goal`}\n` +
  `| Check | Result | Evidence |\n|---|---|---|\n${evidence}\n` +
  `${met ? '' : `Open failures:\n${verdict ? verdict.failures.map(f => `- ${f.what} (${f.where})`).join('\n') : 'no verdict'}\n`}`,
  { label: 'ship', phase: 'Ship' })

return { recipe: A.recipe, goal: plan.goal, met, rounds: round, history, shipped: typeof shipped === 'string' ? shipped : shipped }
