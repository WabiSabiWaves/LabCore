# LabCore — iOS mobile testing limitations

Recorded: 2026-12-05  
Evidence: LabCore mobile testing session, December 4, 2026  
Status: Known limitation; interactive local iPhone validation unresolved.

## Observations

- `pickFolder` selects folders, not ZIP archives. Extract the ZIP in Files, select the LabCore root, and use `ls` to inspect its contents.
- `python3 -m http.server 8000 --bind 127.0.0.1` successfully served an HTTP 200 response. Safari stalled while a-Shell was backgrounded; the request completed when returning to a-Shell. This is consistent with iOS background suspension, rather than proof of an application defect.
- The `internalbrowser` workaround was attempted. A combined Python/threading approach encountered an occupied port 8000 and subsequently a segmentation fault on port 8080. A separate internalbrowser attempt displayed partial styling and the Analyze control did not respond.
- No reliable interactive mobile testing workflow was established. Do not mark the application itself as defective or validated based on these attempts alone.

## Workflow decision

| Environment | Responsibility |
| --- | --- |
| a-Shell / Files | Inspect and organize extracted source files |
| HP desktop / Node.js | Run automated engine and regression tests; host locally; debug code |
| GitHub Pages or reachable desktop-hosted server | Serve a browser-testable application to mobile devices |
| iPhone Safari | Validate rendering, touch controls, exports and audio where applicable |
| Offline test | Separately verify offline behavior; do not assume a hosted app works offline |

## Avoid repeating

Do not default to the a-Shell-to-Safari localhost workflow, repeatedly change ports or bind addresses to troubleshoot the same suspension issue, or repeat the failed combined threading/internalbrowser approach. Revisit only as a targeted experiment when a relevant environmental change or credible new workaround exists.

## Release gate

Record automated regression, desktop browser, mobile browser, audio (where applicable), and offline results independently. Mobile and offline validation remain pending until demonstrated. A hosted mobile test is not evidence of offline operation.

## Related documentation

- [Agent delivery, workarounds and limitations](agent-workflow-limitations.md): Manus mobile attachment limitation, GitHub delivery, agent onboarding and contribution validation.
