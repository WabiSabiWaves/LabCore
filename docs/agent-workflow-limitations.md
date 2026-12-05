# LabCore — Agent delivery, workarounds and limitations

Recorded: 2026-12-05

## Known delivery limitation

Manus on iOS did not accept the LabCore ZIP attachment in the user's mobile workflow. Do not repeat ZIP attachment instructions as the default for Manus mobile. This is an observed workflow limitation, not a claim that all Manus clients or future versions reject ZIP files.

## Delivery matrix

| Environment | Preferred delivery | Status / caveat |
| --- | --- | --- |
| Manus mobile | Link to the master GitHub repository and relevant documentation | Recommended workaround; confirm that the agent can actually read the files before starting work. |
| Gemini | Attach the LabCore developer ZIP | Used for FrequencyLab development; verify archive contents and resulting contribution independently. |
| ChatGPT | Developer ZIP or connected GitHub repository | Both are available in this workflow; check the exact revision and source access. |
| Desktop development | Local checkout of the master repository | Preferred for integration, Node regression tests and deeper debugging. |

## Manus onboarding prompt

Access https://github.com/WabiSabiWaves/LabCore. Read the available framework source and documentation, including `docs/agent-workflow-limitations.md` and `docs/mobile-testing-limitations.md`. Identify the revision you accessed, summarize the architecture and testing constraints, and report any missing files or access limitations. Do not modify the repository or generate an application until instructed.

If the repository does not yet contain the complete developer skill, provide the relevant instructions as text or a readable link rather than assuming the agent has access to the ZIP. Do not claim onboarding is successful until the agent demonstrates access to the required files. Never include credentials in a prompt or public repository.

## Contribution and validation policy

1. Use the master repository as the source of truth; identify the baseline revision supplied to each agent.
2. Treat agent-generated archives as separate candidate contributions, not updates to the master repository.
3. Independently review and test the contribution, preserving existing apps and shared framework files during integration.
4. Run regression tests before deployment and record mobile, audio and offline validation separately.
5. Consult [mobile testing limitations](mobile-testing-limitations.md) before suggesting iPhone testing. Do not default to a-Shell localhost in Safari or repeat the failed internalbrowser/threading workaround.
6. Record newly observed agent limitations, attempted workarounds, results and verification status here. Retest failed paths only when a relevant change justifies it.

The GitHub delivery workaround for Manus is recommended, not yet verified end-to-end in the current session. Developer ZIP revisions should be synchronized with the repository documentation when regenerated.
