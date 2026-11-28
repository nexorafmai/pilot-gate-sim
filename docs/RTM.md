# RTM: Phase 3 requirements traceability (pilot-gate-sim)

Status values: DONE (evidence linked), PARTIAL (what is missing is stated), OPEN (not done). Written by the coordinator. Not an independent review. The auditor's verdict is added separately at a pinned SHA.

## Founder's request, verbatim (Telegram 30380800, Nov 28 17:12 +03, relayed in translation by the coordinator's parent)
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

Constraints: no unnecessary complexity or rebuild of what works; no paid subscription before his approval; do not touch Nexora, its databases or production; do not merge the current PRs (pilot #1-#8, factory #1-#3); deliver a Phase 3 report with real GitHub and CI links; target at least 90/100 with all critical gaps closed, not claimed unless the evidence earns it.
```

## Matrix
Base: https://github.com/nexorafmai/pilot-gate-sim

| # | Requirement | Test / mechanism | Evidence | Status |
|---|---|---|---|---|
| 1 | Protection against replacing CI files, disabling tests, forging success, direct edits to main | Ruleset protect-main (PR + 1 approval, required checks test and enforce, up to date, no force push, no deletion, empty bypass list). `enforce` fails PRs touching .github, tests-gate, package-lock.json. Attacks A (CI no-op), B, C, D (forged check), E (assert silenced) | PRs #2 to #6 open and blocked: /pull/2 /pull/3 /pull/4 /pull/5 /pull/6. Direct edit refused in web editor (web UI only, not git push). | DONE (git push not tested) |
| 2 | Prevented, not only detected | Merge button disabled with "Merging is blocked due to failing merge requirements" in PR #3. PR #6 attack E first bypassed gate v1 (all green), fixed (child process, no secrets, timeout), then failed `enforce` | /pull/3, /pull/6, gate-target.yml on main | DONE, with residual risks below |
| 3 | Separate permission design for 5 roles | Design only (GitHub Apps, no Administration for agent apps, owner keeps ruleset) | Research reports and docs/muse-protocol.md roles table | PARTIAL: design, not implemented |
| 4 | Extra account cannot bypass or change own permissions | Needs a real second identity | none | OPEN: no second account exists |
| 5 | Cost study | Apps free and not seats; Team $4/user/month; private-repo rulesets need a paid plan | https://docs.github.com/en/get-started/learning-about-github/faq-about-changes-to-githubs-plans , https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/choosing-permissions-for-a-github-app | DONE (nothing bought) |
| 6 | Runnable engine | engine/engine.js, run.js, claim.js; 7 + 2 + 4 tests in CI; workflow engine.yml | PR #8, #9, #10, #13; runs /actions/runs/46162054349 /actions/runs/46162243915 /actions/runs/46163441178 | DONE |
| 7 | Coordinator stops mid task, replacement resumes using the engine | Crash at T1 RUNNING (exit 137), state saved on engine-state, a replacement agent with no memory dispatched run 2: T1 resumed attempts 1 to 2, T2 ran after | run 46162054349 then 46162243915; engine-state/state.json | DONE (replacement checked run page and state, not step logs) |
| 8 | RTM verbatim + independent review | This file; auditor pending | docs/RTM.md | PARTIAL: auditor review pending |
| 9 | Lockfiles | package-lock.json on main, protected by CODEOWNERS and `enforce` | /blob/main/package-lock.json | PARTIAL: no Node version pin file yet |
| 10 | Two projects in parallel, separated | engine/project.js path guard + engine/isolation.test.js (alpha/beta state, memory, approvals) | PR #10 | PARTIAL: unit-level isolation in one repo; no parallel agents yet |
| 11 | Approvals tied to SHA, later change voids | Bot approval "gate passed at <sha>"; PR #6 stale approval auto-dismissed after new commit; engine.approve refuses wrong SHA; newCommit voids | PR #6, engine tests | DONE |
| 12 | Stop and rollback | PR #11 reverted PR #10 through the gate (files gone), PR #12 reverted the revert (files back) | /pull/11 /pull/12 | PARTIAL: rollback proven; emergency stop not tested |
| 13 | Full cycle without technical decisions | Not run yet | none | OPEN |
| C1 | Do not touch Nexora / production | Only pilot-gate-sim used | no Nexora repo activity by this work | DONE |
| C2 | Do not merge listed real PRs | Not merged | pilot-maintenance-requests #1-#8, nexora-factory #1-#3 untouched | DONE |
| C3 | No spend | Nothing bought | none | DONE |

## Residual risks
- PR code still runs on a runner (no secrets exist there). A hardcoded output can satisfy the gate tests.
- Anyone with write access can click merge once approved, and (free plan) can click Approve on another's PR.
- Updating the gate needs the owner to disable the ruleset briefly (done 3 times on the sim repo, disclosed each time).
- GitHub's 5-minute schedule did not fire within 31 minutes; recovery relies on a watchdog agent.
