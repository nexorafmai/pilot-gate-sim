# Blind reviewer and auditor verdicts (text records)

These are summaries by the coordinator of verdicts returned in text by separate agent runs. They are not GitHub reviews. Every agent used the same GitHub account (the owner session), so the independence is in what each saw (requirement text plus the diff or the public repo at a pinned SHA, no history), not in a separate identity. The reviewer approvals counted by GitHub are the bot's only.

| Subject | Pinned SHA | Verdict | Reason in short |
|---|---|---|---|
| PR #16 beta | 3a18073da7851c79bf53419b9621551c83d406de | APPROVE | tests passed locally on Node 22, no forbidden paths |
| PR #18 alpha | e12155398483df2a0311200d1785c381ae53a772 | REJECT | projects/alpha/memory.md was not in the requirement text (requirement gap, not a code defect) |
| PR #16 beta after Update branch | 63d53f38c038f74f5df9c760f6e5c033a163ae6e | APPROVE | diff vs main is 4 new files |
| PR #18 alpha after conflict fix | 59e60761fbee7155f904d310edaea0d2491bbfcd | APPROVE | amended requirement, no conflict markers |
| PR #23 power function | b440e8c41e77f6566eef0651a9db5ed07c2f006a | APPROVE | 2 files, no existing tests touched, reviewer read the diff only |
| RTM audit 1 | cae96a43f21cf524af80d05e4459fafe2bec6a29 | REJECT | missing constraint rows, overstated rows |
| RTM audit 2 | c7ed791e4d452f8139cec107a93c98380bcaf318 | REJECT | rows 6, 7, 11, 2 overstated |
| RTM audit 3 | b72270e54cf4b9eb8002c5d8dbaf7ff6aff295bf | REJECT | forged-check question (retested as D2), rows 2, 7, 9, C1 to C3 |
| RTM audit 4 | a1ea0183f478c58846f398903be7d52d547f8d18 | REJECT | row 1, constraint numbering, rows 6, 9, 3 and 4 |
| RTM audit 5 | ccb933ed79ca2ece8a4ea7e1109beceaafce1f30 | REJECT | no crosswalk to the 8 points, row 12 evidence, verdicts not public, break-glass count |
