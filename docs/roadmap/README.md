# Connexio Implementation Roadmap

This roadmap turns the current pre-roadmap into releasable, cumulative product
milestones. The current baseline is Connexio `0.4.0`. No dates or effort
estimates are implied.

## Release principles

- Each version is a complete, usable release. Its promised behavior is fully
  implemented, tested, and documented before publication; it must not rely on a
  feature planned only for a later version.
- Versions are cumulative: a release includes the supported behavior of earlier
  releases plus its own complete vertical slice.
- Releases `0.5.0` through `0.12.0` add functionality while retaining the
  existing `graph()` API. `1.0.0` is the planned breaking release that removes
  `graph()` and public `ngraph` types after replacement APIs have shipped.
- Each version file contains issue-sized work items and a release acceptance
  gate. Split the work into repository issues only after confirming the
  interfaces and tests needed for that milestone.
- Defer a release if its acceptance gate is incomplete. Do not publish a
  partially working feature behind a promise of completion in a later version.

## Planned versions

| Version | Release outcome |
| --- | --- |
| [0.5.0](./0.5.0-public-graph-api.md) | Public graph data API and instance lifecycle |
| [0.6.0](./0.6.0-interactive-exploration.md) | Programmatic and pointer-based graph exploration |
| [0.7.0](./0.7.0-css-styles-and-selectors.md) | CSS-inspired selectors, cascade, and data-driven styles |
| [0.8.0](./0.8.0-force-layout-stability.md) | Stable force layout and explicit anchor behavior |
| [0.9.0](./0.9.0-native-and-custom-layouts.md) | Seeded random, hierarchical, and consumer-defined layouts |
| [0.10.0](./0.10.0-worker-layout.md) | Worker-backed force layout and reusable worker protocol |
| [0.11.0](./0.11.0-centrality-and-clustering.md) | Centrality metrics and clustering coefficients |
| [0.12.0](./0.12.0-community-detection.md) | Community detection with typed membership results |
| [1.0.0](./1.0.0-stable-public-api.md) | Stable public API and removal of the exposed graph backend |
| [1.1.0](./1.1.0-collapsible-aggregation.md) | Optional collapsible node aggregation |
| [1.2.0](./1.2.0-advanced-visualization.md) | Advanced rendering customization and optional navigation tools |

The sequence prioritizes the usable public model, exploration, styling, layout,
and network analysis before advanced visual features. Milestones after `1.0.0`
are additive extensions; the stable core remains useful without them.

## Dependency outline

- `0.6.0` builds on the public data and lifecycle contracts from `0.5.0`.
- `0.7.0` uses the element states and events from `0.6.0`.
- `0.8.0` uses the public position and pinning contracts from `0.5.0`.
- `0.9.0` completes the layout API introduced in `0.8.0`.
- `0.10.0` runs the existing force layout off the main thread; it does not
  require analytics to be implemented first.
- `0.11.0` reuses the worker infrastructure from `0.10.0`.
- `0.12.0` reuses the graph snapshot and analysis result conventions already
  shipped.
- `1.0.0` is gated on all pre-1.0 public replacements, tests, and migration
  documentation being complete. No post-1.0 milestone is required for it.
- `1.1.0` and `1.2.0` rely only on the stable `1.0.0` API and each can be used
  without the other.

