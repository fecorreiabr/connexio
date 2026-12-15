/** @jest-environment jsdom */

import createGraph from '../../src/connexio';
import { hash } from '../../src/util/hash';
import { Graph, Link, LinkData, NodeData } from '../../src/plugins/ngraph';

jest.mock('../../src/components/pixi-graph', () => ({
    PixiGraph: jest.fn().mockImplementation(() => ({
        startRenderer: jest.fn(),
    })),
}));

jest.mock('../../src/input/global-input', () => ({
    __esModule: true,
    default: jest.fn(),
}));

function createContainer(): HTMLElement {
    return document.createElement('div');
}

function collectLinks(graph: Graph<NodeData, LinkData>) {
    const links: Link[] = [];
    graph.forEachLink(link => {
        links.push(link);
    });
    return links;
}

describe('createGraph API', () => {
    it('loads graph data and keeps parallel links', () => {
        const api = createGraph(createContainer(), { layout: 'fixed' });
        api.initGraph({
            nodes: [
                { id: 'service', data: { type: 'service', label: 'API' } },
                { id: 'database', data: { type: 'database' } },
            ],
            links: [
                { fromId: 'service', toId: 'database', data: { uuid: 'one', groupId: 'pair' } },
                { fromId: 'service', toId: 'database', data: { uuid: 'two', groupId: 'pair' } },
            ],
        });

        expect(api.graph()?.getNodeCount()).toBe(2);
        expect(api.graph()?.getLinkCount()).toBe(2);
        expect(api.graph()?.getNode('service')?.data.label).toBe('API');
    });

    it('adds new nodes without overwriting existing node data and preserves new links', () => {
        const api = createGraph(createContainer(), { layout: 'fixed' });
        api.initGraph({
            nodes: [{ id: 'service', data: { type: 'service', label: 'Original' } }],
            links: [{ fromId: 'service', toId: 'service', data: { uuid: 'first', groupId: 'self' } }],
        });

        api.addData({
            nodes: [
                { id: 'service', data: { type: 'changed', label: 'Replacement' } },
                { id: 'worker', data: { type: 'worker' } },
            ],
            links: [{ fromId: 'service', toId: 'worker', data: { uuid: 'second', groupId: 'pair' } }],
        });

        expect(api.graph()?.getNodeCount()).toBe(2);
        expect(api.graph()?.getLinkCount()).toBe(2);
        expect(api.graph()?.getNode('service')?.data.label).toBe('Original');
        expect(api.graph()?.getNode('worker')?.data.type).toBe('worker');
    });

    it('applies node and link transformers and derives stable link metadata', () => {
        const api = createGraph(createContainer(), { layout: 'fixed' });
        const rawLink = { fromId: 'service', toId: 'database', label: 'queries' };
        api.initGraph(
            {
                nodes: [
                    { id: 'service', kind: 'service', label: 'API' },
                    { id: 'database', kind: 'database', label: 'DB' },
                ],
                links: [rawLink],
            },
            {
                nodeTransformer: node => ({
                    id: node.id,
                    data: { type: node.kind, label: node.label },
                }),
                linkTransformer: link => ({
                    fromId: link.fromId,
                    toId: link.toId,
                    data: { label: link.label },
                }),
            }
        );

        const graph = api.graph();
        const [link] = collectLinks(graph!);
        expect(graph?.getNode('service')?.data).toEqual({ type: 'service', label: 'API' });
        expect(link.data.uuid).toBe(hash(rawLink));
        expect(link.data.groupId).toBe(hash({ service: '', database: '' }));
        expect(link.data.label).toBe('queries');
    });

    it('removes only the requested parallel link and removes incident links with a node', () => {
        const api = createGraph(createContainer(), { layout: 'fixed' });
        api.initGraph({
            nodes: [
                { id: 'a', data: { type: 'service' } },
                { id: 'b', data: { type: 'database' } },
            ],
            links: [
                { fromId: 'a', toId: 'b', data: { uuid: 'first', groupId: 'pair' } },
                { fromId: 'a', toId: 'b', data: { uuid: 'second', groupId: 'pair' } },
            ],
        });

        const graph = api.graph()!;
        const firstLink = collectLinks(graph).find(link => link.data.uuid === 'first')!;
        api.removeLink(firstLink.id);

        expect(graph.getLinkCount()).toBe(1);
        expect(collectLinks(graph).map(link => link.data.uuid)).toEqual(['second']);

        api.removeNode('b');
        expect(graph.getNode('b')).toBeUndefined();
        expect(graph.getLinkCount()).toBe(0);
    });

    it('initializes through addData when no graph exists', () => {
        const api = createGraph(createContainer(), { layout: 'fixed' });
        api.addData({
            nodes: [
                { id: 'a', data: { type: 'service' } },
                { id: 'b', data: { type: 'database' } },
            ],
            links: [{ fromId: 'a', toId: 'b', data: { uuid: 'one', groupId: 'pair' } }],
        });

        expect(api.graph()?.getNodeCount()).toBe(2);
        expect(api.graph()?.getLinkCount()).toBe(1);
    });

    it('throws when removing graph elements before initialization', () => {
        const api = createGraph(createContainer());

        expect(() => api.removeNode('missing')).toThrow();
        expect(() => api.removeLink('missing')).toThrow();
    });
});
