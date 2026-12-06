# Schwung catalog audit — 2026-12-06

Parent registry record: charlesvestal--schwung. Catalog snapshot: [schwung-modules.json](schwung-modules.json), source Git blob 06e7af0ccc03fb4937405e3836264f6fd33ac463. Catalog host 1.9.5; 192 modules, 186 distinct repository strings, 81 sound generators, 52 audio FX, 14 MIDI FX, 24 tools, 21 overtake modules. 30 P1 review candidates, 21 flagged for asset review based on catalog metadata. No services enabled. Shared repos retain separate module IDs; these are not 192 new top-level integrations.

## Selected README review

- [RemoteFM14Move](https://github.com/Quixotic7/remoteFM14Move): upstream reports native execution of translated .rfm1 firmware, Move-specific control mappings, browser editor and three firmware/instrument slots with Schwung FX. Cross-reference the FM-1 Research Library; investigate wasm2c pipeline, [rfm1cs-abletonmove](https://github.com/Quixotic7/rfm1cs-abletonmove), [Move Remote](https://github.com/Quixotic7/abletonmoveremote), simulator and firmware rights. Bit-identical output is an upstream claim, not independently reproduced.
- [Vial](https://github.com/andree182/schwung-vial): upstream reports Vital/Vial native presets and approximate Helm and Surge XT import. Study original [Vial](https://github.com/buchenberg/vial) and translation source for PresetBridge; map unsupported parameters and compare rendered audio. Do not imply lossless conversion.
- [AutoSample](https://github.com/charlesvestal/schwung-autosample): upstream describes MIDI-driven sampling and SFZ export, loop detection and velocity layers. Evaluate as a portable multisampling workflow. README reports MIT and KissFFT BSD-3-Clause; verify dependency/asset rights separately.
- [Stems](https://github.com/charlesvestal/schwung-stems): SpleeterRT-based three-stem offline processing, chunked long files; compare with existing Stems MCP and hardware stem separation. Upstream speed and memory measurements are not LabCore tests.

## Architecture

Prefer original portable DSP libraries over Move-specific wrappers. Keep sample formats (SFZ, SF2, SYX, Vital) distinct from engine and device control. Separate real-time DSP/control from agent orchestration; no network gateway in audio callback. Do not install binaries, execute remote installer scripts or access real hardware from this catalog. Review immutable revision, full transitive licensing, ROM/sample/model rights, dependency provenance, compatibility, recovery, and simulated tests before promoting each candidate.

Audit level: full catalog inventory and preliminary classification, selected documentation review only. Individual code and license audits pending. The catalog is a snapshot, not a live feed. Research Library/Notion was not modified by this commit.
