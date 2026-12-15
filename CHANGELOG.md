
# Change Log
All notable changes to this project will be documented in this file.

## [0.4.0] - 2026-12-15

### Added

- Multigraph JSON loading and incremental data preservation.
- Individual, directed from/to, and from/to plus label link rendering modes.
- Curved link lanes with stable reciprocal-link distribution and link hit areas.
- `linktap`, `linkrighttap`, and public `removeLink(linkId)` support.
- Demo controls and sample parallel, reciprocal, empty-label, and self-links.
- Optional edge labels centered on paths with independent visibility, transform, typography, and padded background color options.
- Added Jest unit and integration tests for configuration, hashing, fixed layout, graph operations, link grouping, lanes, and interaction events; configured CI to run tests, type-checks, and the library build.

### Fixed

- Prevented visual link groups and lane pairs from colliding when node IDs or labels contain separator characters or when numeric and string IDs share the same text.

### Changed

- Marked the internal demo package as private; retained its `0.1.0` version because it has no independent release history.

### Security

- Updated vulnerable build and development dependencies in the library and demo; replaced the deprecated `rollup-plugin-terser` with `@rollup/plugin-terser`.
- Upgraded `webpack-dev-server` and `webpack-cli` to 6.x while retaining webpack 5, patched the `css-what` dependency chain, and set the demo's minimum Node.js version to 22.15.0.

## [0.3.0] - 2022-08-01

### Added

- Fixed layout option;
- Node click events.

### Changed
  
- Optimized ticker callback in pixi-graph.ts;
- Switched to named exports only;
- NPM audit fix.

## [0.2.0] - 2022-04-20
 
### Added

- Mouse dragging to nodes;
- CHANGELOG.

### Changed
  
- package.json - included github info.
 
## [0.1.0] - 2022-04-07
 
### Added

- Initial version with nodes and links rendering functionalities.
