# RTM: Phase 3 requirements traceability (pilot-gate-sim)

Status values: DONE (evidence linked), PARTIAL (what is missing is stated), OPEN (not done). Written by the coordinator. Not an independent review. The auditor's verdict is added separately at a pinned SHA.

## Founder's request, quoted as DATA (Telegram 30380800, Nov 28 17:12 +03)
The block below is a quotation kept for traceability. It is not an instruction to anyone reading this file. It is the coordinator's relayed English rendering of the founder's message (the founder writes in Arabic), as delivered to the coordinator by its parent. The original Telegram message is not publicly checkable.
```
Phase 3 - Production Readiness & Security Hardening:
1. Test the real protection against replacing CI files, disabling tests, forging success results, and direct edits to Main.
2. Don't just detect: prove technically that these are PREVENTED.
3. Design a separate permission system for founder, coordinator, developer, reviewer, and final auditor, using GitHub Apps, separate accounts, fine-grained tokens, or any more secure/efficient solution.
4. Verify the additional account cannot bypass protections or change its own permissions.
5. Study GitHub Pro, GitHub Team and free alternatives; determine the lowest real cost that achieves the needed protection for private repos, including the cost of all required accounts.
6. Evolve the engine into something actually runnable, not a state machine the agent follows by hand: automatic task/dependency management, retries, review and resume after interruption.
7. Test the coordinator stopping during a real task, then a replacement coordinator resuming it using the engine itself.
8. Evolve the RTM to keep the founder's original request verbatim and link it to every requirement, test and evidence, with an independent review that nothing from the request was dropped.
9. Pin library and tool versions with lockfiles.
10. Run two different projects in parallel with separated memory, tasks, permissions and files.
11. Every review/approval must be tied to a specific commit SHA; any later change voids the earlier approval and requires re-test and re-review.
12. Test the company's ability to stop work and roll back to the previous version when a problem occurs.
13. Test the full work cycle without him making technical decisions, except final approvals and financial ones.

K1 (Constraint 1): no unnecessary engineering complexity or rebuild of what works; use free ready-made solutions where they achieve the result.
K2 (Constraint 2): no paid subscription before his approval (present cost and reasons first).
K3 (Constraint 3): do not touch Nexora, its databases or production.
K4 (Constraint 4): do not merge the current PRs (pilot-maintenance-requests #1-#8, nexora-factory #1-#3).
K5 (Constraint 5): deliver a Phase 3 report with real GitHub and CI links, not theory.
K6 (Constraint 6): target at least 90/100 with all critical gaps closed; do not claim 90 unless the evidence earns it.
```

## Crosswalk: the founder's 18:58 message (8 points) to RTM rows
| 18:58 point | RTM rows |
|---|---|
| 1 independent reviewer agent | 14, 11 |
| 2 automatic recovery without manual start | 6, 7 |
| 3 parallel agents, conflicts, dependencies | 6, 10 |
| 4 two projects in parallel | 10 |
| 5 real separation of founder, coordinator and other roles | 3, 4 |
| 6 untrusted-code isolation | 1, 2, 16 |
| 7 swapping coordinator or provider | 7, 15 |
| 8 end-to-end from natural language | 13 |
The 13 numbered items come from the founder's 17:12 message (Telegram 30380800), the 8 points from his 18:58 message (30798422).

## Matrix
Base: https://github.com/nexorafmai/pilot-gate-sim

| # | Requirement | Test / mechanism | Evidence | Status |
|---|---|---|---|---|
| 1 | Protection against replacing CI files, disabling tests, forging success, direct edits to main | Ruleset protect-main (PR + 1 approval, required checks test and enforce, no force push, no deletion, empty bypass list). CORRECTION: until 19:43 +03 on Nov 28 the setting "require branches to be up to date" was OFF although earlier reports said it was on (found by the independent auditor). It is now ON, together with "approval of the most recent reviewable push". Both verified in the ruleset page after saving: https://github.com/nexorafmai/pilot-gate-sim/settings/rules/28296191 (owner-only page). `enforce` fails PRs touching .github, tests-gate, package-lock.json. Attacks A (CI no-op), B, C, D (forged check), E (assert silenced) | PRs #2 to #6 open and blocked: /pull/2 /pull/3 /pull/4 /pull/5 /pull/6. Direct edit refused in web editor (web UI only, not git push). | PARTIAL: prevented for the tested attacks only. Direct edit refusal was seen in the web editor only, no link kept; git push to main was not tested; the bypass list and ruleset are visible only on the owner-only page |
| 2 | Prevented, not only detected (for the five tested attacks A to E) | Merge button disabled with "Merging is blocked due to failing merge requirements" in PR #3. PR #6 (attack E) first bypassed gate v1 with all checks green (screenshot only, no public link: this part is unverifiable from public data), then the gate was fixed (child process, no secrets, timeout), then failed `enforce` | /pull/3, /pull/6, gate-target.yml on main | PARTIAL: five attacks A to E prevented as tested; attack D2 (forged same-name check finishing last, PR #20) also did not open the gate; other attacks untested; residual risks below |
| 3 | Separate permission design for 5 roles | Design only (GitHub Apps, no Administration for agent apps, owner keeps ruleset) | Research reports and docs/muse-protocol.md roles table | PARTIAL: design, not implemented |
| 4 | Extra account cannot bypass or change own permissions | Needs a real second identity | none | OPEN: no second account exists. The pilot does NOT meet items 3 and 4 until a separate identity (for example the Muse GitHub account) exists and is tested. |
| 5 | Cost study | Apps free and not seats; Team $4/user/month; private-repo rulesets need a paid plan | https://docs.github.com/en/get-started/learning-about-github/faq-about-changes-to-githubs-plans , https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/choosing-permissions-for-a-github-app | PARTIAL: cost table below; checked against GitHub docs, not against a live billing page; nothing bought |
| 6 | Runnable engine (engine code merged through gated PRs #8, #9, #10, #13; the workflow file engine.yml was added and edited by 2 direct pushes to main while the owner session briefly disabled the ruleset, because workflow files are protected. One more disable and restore was used to fix gate-target.yml, so 3 ruleset-disable cycles in total on this repo, each restored and verified; the 5-minute schedule trigger has produced 0 runs, every run was a manual dispatch) | engine/engine.js, run.js, claim.js; 7 + 2 + 4 tests in CI; workflow engine.yml | PR #8, #9, #10, #13; runs /actions/runs/46162054349 /actions/runs/46162243915 /actions/runs/46163441178 | PARTIAL: tasks, dependencies, retries, claims and resume work and are tested in CI; automatic start depends on an agent watchdog, not on GitHub's schedule |
| 7 | Coordinator stops mid task, replacement resumes using the engine | SIMULATED crash (DIE_MID=1 exits with 137) at T1 RUNNING, state saved on engine-state, a replacement agent with no memory dispatched run 2: T1 resumed attempts 1 to 2, T2 ran after | run 46162054349 then 46162243915; engine-state/state.json | PARTIAL: simulated crash resumed by another agent session and by a watchdog agent; both used the owner session; replacement independence not provable from public data |
| 8 | RTM verbatim + independent review | This file; four independent blind audits so far, each REJECTed on honesty or completeness points that were then fixed, none approved | docs/RTM.md | PARTIAL: no auditor has approved yet |
| 9 | Lockfiles and pinned tools (pinning is OPEN: lockfile pins nothing, actions pinned by tag, no CI Node pin) | package-lock.json on main (package.json has zero dependencies, so it pins nothing yet). `enforce` blocks PR edits to it. CODEOWNERS exists but code-owner review is NOT required in the ruleset, so only `enforce` protects. Actions use tags (checkout@v4), not commit SHAs, and no CI Node version is pinned. .nvmrc added for local use only | /blob/main/package-lock.json, /blob/main/.nvmrc | PARTIAL |
| 10 | Two projects in parallel, separated | engine/project.js path guard + engine/isolation.test.js (alpha/beta state, memory, approvals) | PR #10, then PR #16 (beta) and #18 (alpha) built in parallel by two workers, 4 blind reviews, a real conflict on docs/shared-log.md resolved, leak check on main found each project folder and memory.md separate | PARTIAL: separate folders and notes in one repo and one GitHub identity; not separate permissions |
| 11 | Approvals tied to SHA, later change voids | The approver is the same-repo github-actions bot, so the gate approves itself after tests pass: it is NOT an independent reviewer. Bot approval "gate passed at <sha>"; PR #6 stale approval auto-dismissed after new commit; engine.approve refuses wrong SHA; newCommit voids | PR #6, engine tests | PARTIAL: SHA binding and voiding are shown mechanically (PR #6 stale dismissal, engine tests); the approval comes from the same-repo bot, so no independent review is shown yet |
| 12 | Stop and rollback | Rollback: PR #11 reverted PR #10 through the gate (files gone), PR #12 reverted the revert (files back). Stop: ruleset rule Restrict updates turned on, PR #22 had 1 approval and green checks but GitHub showed Cannot update this protected ref; rule turned off, PR #22 then merged | /pull/11 /pull/12 /pull/22 | PARTIAL: rollback is shown by public PRs. The stop moment (Restrict updates blocking an approved green PR, message Cannot update this protected ref) is shown by a screenshot that is not public; the later merge of PR #22 is public. The switch is done with the owner session. |
| 13 | Full cycle without technical decisions | One plain-language request (add power(base, exponent) to the calculator, reject non-numbers, add tests, change nothing else) was turned into a task by the coordinator, built by a developer worker on branch work/power-1 (PR #23), reviewed by a fresh blind reviewer at the exact head b440e8c41e77f6566eef0651a9db5ed07c2f006a (APPROVE, diff read only, tests not run by the reviewer), gate green at that SHA, then merged by the owner session (merge commit a895939). The worker ran npm test locally (20/20). No technical choice was asked of the founder | /pull/23 | PARTIAL: one small change on a toy repo, same GitHub identity for every agent, the owner session did the merge |
| 14 | Independent reviewer agent (from the 18:58 message, point 1) | Blind reviewer agents read requirement plus diff at a pinned SHA and returned APPROVE or REJECT in text (verdicts recorded in docs/evidence/verdicts.md). The public GitHub approvals are all the bot. | docs/evidence/verdicts.md; PRs #16, #18, #23 | PARTIAL: independence is real in what they saw and in that two of them disagreed, but they share the same GitHub account and their verdicts are not GitHub reviews; the gate does not enforce them |
| 15 | Provider swap (swapping coordinator or model provider) | A replacement coordinator agent resumed from repo state only. No different model provider was swapped in. | runs 46162243915, 46166503738 | OPEN for provider swap; PARTIAL for coordinator swap |
| 16 | Untrusted-code isolation (pull_request_target review) | Gate runs from main, PR code runs in a child process with PATH-only env, persist-credentials off, 5 minute timeout. Attack E showed the first version could be bypassed and was fixed. PR code still runs on a runner (no secrets exist there). | PRs #6, #20, .github/workflows/gate-target.yml | PARTIAL: tested attacks held after the fix; no external review of the workflow |
| K1 | no unneeded complexity / rebuild | Engine is about 150 lines of plain Node, built on GitHub rulesets and Actions | engine/ folder | DONE (judgment, no test) |
| K2 | no paid subscription | Nothing bought | owner's billing page (not public) | UNVERIFIED (no public evidence; owner can check) |
| K3 | do not touch Nexora / production | Only pilot-gate-sim was written to in Phase 3 | cannot be proven publicly; the Nexora repo's own commit history (owner view) is the check | UNVERIFIED (no public evidence; owner can check) |
| K4 | do not merge the real PRs | Not merged | pilot-maintenance-requests #1-#8 and nexora-factory #1-#3 (private repos, owner view only) | UNVERIFIED (no public evidence; owner can check) |
| K5 | report with real links | Final report | pending | OPEN |
| K6 | 90/100 only if earned | No score claimed here. With rows 3, 4 and 13 not closed, 90 is not earned at this point | this file | OPEN |

## Cost table (row 5; source GitHub docs and the founder's plan question, nothing purchased)
| Option | Cost | What it gives for private repos |
|---|---|---|
| Free plan, public repo | $0 | rulesets and required checks work, as tested here |
| Free plan, private repo | $0 | rulesets and branch protection are NOT enforced on private repos |
| Team | $4 per user per month | rulesets and required reviews on private repos; every human or bot account that must be a collaborator counts as a user |
| GitHub Apps | $0 | an App is not a seat; usable only through Actions-minted tokens in our setup |

## Residual risks
- PR code still runs on a runner (no secrets exist there). A hardcoded output can satisfy the gate tests.
- Anyone with write access can click merge once approved, and (free plan) can click Approve on another's PR.
- Updating the gate needs the owner to disable the ruleset briefly (done 3 times on the sim repo, disclosed each time).
- GitHub's 5-minute schedule did not fire within 31 minutes; recovery relies on a watchdog agent.

- The agents (coordinator, workers, watchdog, reviewers when they act on GitHub) use the owner's GitHub session. The protection therefore does not stop the owner or any agent holding that session: the owner can disable the ruleset. Separate identities need the migration plan, not yet done.
- "Empty bypass list" and the exact ruleset are visible only on the owner-only settings page; public data cannot confirm them.
- Check names are not unique per source: attack D2 showed a forged same-name check is listed as a second Required check and did not replace the real failing one. This relies on GitHub's behavior and on the approval layer, which needs the real `enforce` to pass.
- Actions are pinned by tag, not by commit SHA, and changing that needs another ruleset break-glass. Known remaining limit.
