import createGraph from './connexio';
import { NodeEventDetail, LinkEventDetail } from './plugins/ngraph';
import { StageEventDetail } from './plugins/pixijs';

export { createGraph };
export type { GraphOptions, LinkMode } from './options';

interface CustomEventMap {
    bgtap: CustomEvent<StageEventDetail>;
    bgrighttap: CustomEvent<StageEventDetail>;
    graphdrag: CustomEvent<StageEventDetail>;
    graphzoom: CustomEvent<StageEventDetail>;
    nodetap: CustomEvent<NodeEventDetail>;
    noderighttap: CustomEvent<NodeEventDetail>;
    linktap: CustomEvent<LinkEventDetail>;
    linkrighttap: CustomEvent<LinkEventDetail>;
    mousewheel: CustomEvent<number>;
    DOMMouseScroll: CustomEvent<number>;
    MozMousePixelScroll: CustomEvent<number>;
}

declare global {
    interface Event {
        wheelDelta?: number;
        wheelDeltaX?: number;
        // detail?: number;
    }

    interface ElementEventMap extends CustomEventMap {}

    interface Window {
        // onmousewheel was removed in recent typescript, but it is necesssary for retro-compatibility
        onmousewheel: ((this: Window, ev: Event) => any) | null;
    }
}
