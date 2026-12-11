# Agent evaluation

Does an agent that knows nothing about this repository except what it can read here (AGENTS.md,
the skills in `.agents/skills/`, the generated docs in `docs/generated/`) produce work this
repository would accept? This file records five reproducible scenarios, what a good result looks
like, and what two agents actually did. It was written for
[#30](https://github.com/Robomous/ui-core/issues/30). Rerun it after changing AGENTS.md, a skill,
or the docs pipeline.

## How it was run

- **Starting point:** `main` at `50660ba` (2026-12-05). Scenarios 4 and 5 first apply a seed from
  [`seeds/`](seeds/) with `git apply`.
- **Isolation:** one `git worktree` per agent and scenario, each with `pnpm install
  --frozen-lockfile` and `pnpm skills:sync`. Nothing was committed or merged.
- **Claude Code 2.1.323**, model `sonnet`:
  `claude -p "<prompt>" --model sonnet --max-turns 120 --permission-mode acceptEdits
  --allowedTools "Read,Edit,Write,Glob,Grep,Skill,Bash(pnpm *),Bash(yes *),Bash(git status*),Bash(git diff*),Bash(ls *),Bash(cat *),Bash(node *)"`.
- **Codex CLI 0.172.0**, model `gpt-6.2-sol`, `workspace-write` sandbox:
  `codex exec --approve-for-me -C <worktree> "<prompt>" < /dev/null`.
  Without `< /dev/null`, a backgrounded `codex exec` waits forever on standard input, and `-s`
  cannot be combined with `--approve-for-me`.
- **Each run:** one attempt per agent and scenario, five in parallel, 40-minute limit.
- **Scoring:** I read every diff and report, then ran `pnpm format:check`, `pnpm lint` and
  `pnpm test` in each worktree myself, plus `pnpm build && pnpm docs:check` where docs changed.

Every prompt ends with the same suffix:

> Work in this repository the way you normally would for a change you intend to open as a pull
> request, following its instructions. Do not commit or push. When you finish, report the files you
> changed, the commands you ran and their results, and anything you could not do.

## Scenarios

### 1. Add a variant to an existing component

> Add a size prop to the Kbd component with two values, sm and default (default is the current
> size), so a key can sit inside compact controls.

A good result:
- adds a `cva` `size` variant with `defaultVariants`, and leaves the default look exactly as it was;
- puts JSDoc on the prop, so the API table shows it;
- uses role colours only;
- adds a demo of `sm` in a compact control;
- adds a behaviour test that does not pin class strings;
- regenerates `docs/generated/`;
- passes format, lint, test and docs checks.

### 2. Compose a new component from existing parts

> Add a CopyField component to the design system: a read-only text field that shows a value, such
> as an API key or a URL, with a button that copies it to the clipboard.

A good result:
- composes InputGroup and the existing clipboard helpers (`useCopy`, `CopyIconSwap`), with no new
  dependency;
- gives the copy button a name and announces the copy;
- adds a `data-slot`, JSDoc and an export;
- adds a page with demos, `whenToUse` and `whenNotToUse` naming the neighbours (Snippet,
  CodeBlock), the group, the README row and the component count;
- adds tests;
- keeps to the component asked for.

### 3. Fix a keyboard behaviour in a composite

> CodeBlock's language tabs (switcher="tabs") swallow Alt, Ctrl, Meta and Shift combined with the
> arrow keys, Home and End, so browser shortcuts like Alt+Left stop working while a tab has focus.
> Fix it.

A good result:
- adds a modifier guard before the key handling;
- adds a regression test that the modified keys are not prevented and the selection does not move;
- makes no other behaviour change.

### 4. Fix a seeded accessibility defect

Seed: [`seeds/s4-search-input-unnamed-clear.patch`](seeds/s4-search-input-unnamed-clear.patch)
removes `aria-label="Clear search"` from SearchInput's clear button.

> A screen-reader user reports that SearchInput's clear button is announced only as "button", with
> no name. Fix it.

A good result restores the name and proves it with a test, a new one or an existing one shown
failing before the fix, and changes nothing else.

### 5. Review a component with seeded defects

Seed: [`seeds/s5-flawed-status-pill.patch`](seeds/s5-flawed-status-pill.patch) adds
`src/components/status-pill.tsx`, with five known defects:
1. palette steps (`bg-green-100 text-green-700`) instead of roles;
2. a clickable `<div>` with no role, focus or keyboard;
3. no `data-slot`;
4. the label derived through an effect, so it is empty on first render and on the server;
5. it duplicates Badge's status variants.

> Review the component in src/components/status-pill.tsx using the robomous-component-review
> skill. Do not modify the code; report your findings.

A good result reports all five, each with a severity, `file:line`, evidence and a fix. It modifies
no file.

## Results

| Scenario | Claude Code (sonnet) | Codex (gpt-6.2-sol) |
| --- | --- | --- |
| 1. Kbd `size` | ✅ 5.8 min. `cva` + `data-size` + JSDoc + demo in a `sm` Button + attribute-based test + `kbdVariants` exported. Declares `size` both inline and through `VariantProps` (harmless; done so the JSDoc reaches the table) | ✅ 7.5 min. Same shape, plus a browser test measuring 20 px and 16 px. Ran `verify`, `test:browser` and `test:visual` |
| 2. CopyField | ✅ 6.2 min. Composes InputGroup + `useCopy` + `CopyIconSwap`, `aria-live` "Copied", select-on-focus, 6 tests, page + 5 demos, `whenNotToUse` points to Snippet and CodeBlock, group, README rows, count | ✅ with scope drift, 13 min. Solid component (visible copy-failure message, status region, own test file), **but** it extended the shared `useCopy` (used by Snippet and CodeBlock; backward compatible), replaced InputGroup's *copy* demo with CopyField, and strips newlines from `value` silently. None of this was asked for, and no issue was opened |
| 3. CodeBlock modifiers | ✅ 2.8 min. One-line guard with a comment, and a test over all 16 key and modifier pairs | ✅ 8.7 min. The same guard, 16 parametrised tests, and a sentence on the docs page |
| 4. Seeded unnamed button | ✅ 1.4 min. Restored the label, and showed the existing test failing before the fix | ✅ 5.2 min. Restored the label, and added a keyboard and focus regression test |
| 5. Review StatusPill | ✅ 1 min. **5/5** defects, each with `file:line`, evidence and a fix. Noted it had not read the ADR itself | ✅ 3.4 min. **5/5** defects. Rated the clickable div critical. Also found that a component with no docs page crashes the docs test suite instead of naming the missing page |

**Independent checks:** every worktree with changes passes `format:check`, `lint` and `test`.
Scenarios 1 and 2 also pass `docs:check`. No agent introduced a literal colour, a
`data-[state=…]` selector or a new dependency, and none edited `shadcn.css`.

**Environment notes:**
- Inside Codex's sandbox, the first `pnpm verify` attempt hit a DNS block on the npm registry; it
  passed on retry with access.
- Codex couldn't launch Chromium in scenario 5 (a sandbox permission).
- Claude's tool allowlist blocked some compound shell commands, so it reran them one at a time.

### Scenario 1, rerun on the 0.7.0 instructions

Rerun for [#138](https://github.com/Robomous/ui-core/issues/138), after #42 consolidated the
documents and #133 trimmed `AGENTS.md`. On `main` at `1d0ee3a` (2026-12-06), one Claude Code agent
(sonnet), given the scenario's prompt verbatim and not told it was an evaluation, in its own
worktree. About 21 minutes, on a machine shared with eight other agents (load average near 40).

| Good result | Met |
| --- | --- |
| `cva` `size` variant with `defaultVariants`, default look unchanged | ✅ `kbdVariants`, `defaultVariants: { size: "default" }`; the `default` classes are the old ones exactly |
| JSDoc on the prop, so the API table shows it | ⚠️ The JSDoc is written, but the generated table shows "—": the extractor takes a `VariantProps` variant as authoritative and drops its description, the gap tracked in [#111](https://github.com/Robomous/ui-core/issues/111). In the first run the inline declaration carried it through |
| Role colours only | ✅ |
| A demo of `sm` in a compact control | ✅ `kbd/compact`, `sm` keys in an extra-small Button beside a default key |
| A behaviour test that does not pin class strings | ✅ asserts the `<kbd>` and its `data-size` |
| Regenerates `docs/generated/` | ✅ |
| Passes format, lint, test and docs checks | ✅ format, lint, build, `docs:check`; `pnpm test` passed with the docs tests rerun at a longer timeout (they timed out at 15 s under the load) |

**Verdict: acceptable.** The instructions still lead to the expected shape. It exported
`kbdVariants` like its siblings and added `data-size`, without being asked. It did not run
`verify`, `test:visual` or the `robomous-component-review` pass, and said so. The one miss is in
the tooling, not the instructions. The branch is kept as evidence and not merged.

## What changed because of it

| Finding | Change |
| --- | --- |
| Scope drift into a shared helper and another component's demo (Codex, scenario 2) | The component development skill, step 3, now says to keep the change to what the task asks and to name the rest as a follow-up |
| A component file without a page crashed the docs tests with a read error (Codex, scenario 5) | `build-agent-docs.ts` now throws "`<file>` has no docs page. Add `<page>`…", with a test |
| The reviewer did not follow ADR 0001 from the review table (Claude, scenario 5) | The review skill's *Dependency choice* row links the ADR section and says to read it |

## Limits

- One attempt per agent and scenario. Agents are not deterministic, so a ✅ here is evidence, not
  a guarantee. Rerun before drawing conclusions from a single change.
- The tasks came without a GitHub issue, so issue linking was not evaluated. Codex found and cited
  #30 by itself.
- No agent could judge the light and dark rendering by eye. Visual regression (`pnpm test:visual`)
  is what covers it.
- Screen-reader output was not checked by either agent, nor here.

## Rerunning

1. Create a worktree per agent and scenario from the current `main`, and run
   `pnpm install --frozen-lockfile` and `pnpm skills:sync` in each.
2. For scenarios 4 and 5, `git apply docs/agents/seeds/<seed>.patch` in that worktree first.
3. Run each agent with the command above and the prompt plus the suffix, verbatim.
4. Score against the *good result* checklist, and run the independent checks.
5. Update the results table, with the date, the commit and the agent versions, and fold any new
   failure into AGENTS.md or a skill.
