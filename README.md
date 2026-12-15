Connexio
============

Browser-based library for rendering and interacting with [graphs](http://en.wikipedia.org/wiki/Graph_\(mathematics\)).

Work in progress.

## Link rendering

`createGraph(container, options)` supports three link modes through `linkMode`:

- `individual` (default): one visual path per link.
- `fromTo`: one visual path for links with the same directed source and target.
- `fromToLabel`: one visual path for links with the same source, target, and label.

An absent label is distinct from an empty label (`''`) in `fromToLabel` mode.
Set `linkCurveSpacing` to override the lateral spacing between parallel curves.

The model is always multigraph: repeated directed links are preserved and can be
resolved individually with `graph().getLinkById(id)`. Use `removeLink(id)` to
remove one link without removing parallel links.

Link labels are disabled by default to preserve the existing appearance. Set
`showLinkLabels: true` to render them centered and aligned with their paths.
Labels are read from each link's `data.label`. In grouped paths, unique,
non-empty labels are transformed, sorted, and joined with ` · `.

Link label styles are independent of node label styles. `linkLabelFontFamily`,
`linkLabelFontSize`, `linkLabelColor`, and `linkLabelStrokeColor` accept a
specific value or `null` to inherit the corresponding `fontFamily`,
`fontSize`, `fontColor`, and `fontStrokeColor` option. Use
`linkLabelTransform` to transform displayed link labels without changing node
labels or graph data. `linkLabelBackgroundColor` accepts a color number or
`null` to inherit `backgroundColor`; a 2 px inset margin is drawn around the
label to keep the link stroke from running through the text.

## Development

Run the automated test suite with `npm test`. Type-check the library and tests
with `npx tsc --noEmit` and `npx tsc --noEmit -p tsconfig.test.json`, then build
the distributable with `npm run build`. Unit and integration tests do not require
WebGL; renderer appearance and browser-specific interactions should also be
checked in the demo.


License
============

BSD-3-Clause