# General

Rules that are not specific to the web app or the server.

## Repo

npm workspaces. The root [`package.json`](../../package.json) lists `apps/*` and `packages/*`.

| Path                 | Role                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------ |
| `apps/web`           | Web app. [Frontend notes](../frontend/README.md)                                           |
| `apps/server`        | Game server. [Backend notes](../backend/README.md)                                         |
| `apps/worker`        | Background process. Not built yet                                                          |
| `packages/contracts` | Types shared by the server and the web app                                                 |
| `docs`               | Product and technical notes. The build order is [`docs/ROADMAP.md`](../../docs/ROADMAP.md) |
| `.agents`            | These notes                                                                                |

## Decisions

When a choice is not settled by these notes, by `docs/`, or by the code, pause and ask. Give options. Do not pick one and continue.

Create a commit or push only when asked.

## Issues

| Constraint                                                 | File                                                                           |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Settlement production rates are split across unlike fields | [issues/settlement-production-rates.md](issues/settlement-production-rates.md) |
