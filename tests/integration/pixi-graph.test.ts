/** @jest-environment jsdom */

import createNgraph from 'ngraph.graph';
import { createConfig } from '../../src/options';
import createFixedLayout from '../../src/layout/fixed-layout';
import { PixiGraph } from '../../src/components/pixi-graph';
import { Graph, LinkData, LinkEventDetail, NodeData, Vector } from '../../src/plugins/ngraph';
import { TestContainer } from '../helpers/pixi';
import { TestPixiLink } from '../helpers/pixi-components';

jest.mock('../../src/plugins/pixijs', () => {
    const pixi = require('../helpers/pixi');
    return {
        Application: pixi.TestApplication,
        Container: pixi.TestContainer,
        Texture: pixi.TestTexture,
    };
});

jest.mock('../../src/components/pixi-node', () => ({
    PixiNode: require('../helpers/pixi-components').TestPixiNode,
}));

jest.mock('../../src/components/pixi-link', () => ({
    PixiLink: require('../helpers/pixi-components').TestPixiLink,
}));

function createLinkData(uuid: string, label?: string): LinkData {
    const data: LinkData = { uuid, groupId: 'group' };
    if (label !== undefined) data.label = label;
    return data;
}

function createPixiGraph(linkMode: 'individual' | 'fromTo' | 'fromToLabel') {
    const graph = createNgraph<NodeData & { position?: Vector }, LinkData>({ multigraph: true });
    graph.addNode('a', { type: 'service' });
    graph.addNode('b', { type: 'database' });
    graph.addLink('a', 'b', createLinkData('forward-one'));
    graph.addLink('a', 'b', createLinkData('forward-two'));
    graph.addLink('b', 'a', createLinkData('reverse'));

    const layout = createFixedLayout(graph as Graph<NodeData & { position?: Vector }, LinkData>);
    const container = document.createElement('div');
    const pixiGraph = new PixiGraph(container, createConfig({ layout: 'fixed', linkMode }), layout);
    pixiGraph.startRenderer();

    return { graph, container, pixiGraph };
}

function getLinks(pixiGraph: PixiGraph): Map<string, TestPixiLink> {
    return (pixiGraph as unknown as { links: Map<string, TestPixiLink> }).links;
}

function getLinkContainer(pixiGraph: PixiGraph): TestContainer {
    return (pixiGraph as unknown as { linksContainer: TestContainer }).linksContainer;
}

describe('PixiGraph link grouping', () => {
    it('groups directed parallel links and assigns shared geometric lanes', () => {
        const { pixiGraph } = createPixiGraph('fromTo');
        const links = Array.from(getLinks(pixiGraph).values());
        const forward = links.find(link => link.sourceId === 'a')!;
        const reverse = links.find(link => link.sourceId === 'b')!;

        expect(links).toHaveLength(2);
        expect(forward.linkIds).toHaveLength(2);
        expect(reverse.linkIds).toHaveLength(1);
        expect(forward.laneCount).toBe(2);
        expect(reverse.laneCount).toBe(2);
    });

    it('updates the correct group when links are added and removed incrementally', () => {
        const { graph, pixiGraph } = createPixiGraph('fromTo');
        const forward = Array.from(getLinks(pixiGraph).values()).find(link => link.sourceId === 'a')!;
        const added = graph.addLink('a', 'b', createLinkData('forward-three'));

        expect(forward.linkIds).toContain(added.id);
        expect(forward.linkIds).toHaveLength(3);

        graph.removeLink(added);
        expect(forward.linkIds).toHaveLength(2);
        expect(getLinks(pixiGraph).size).toBe(2);

        forward.linkIds
            .map(id => graph.getLinkById(id)!)
            .forEach(link => graph.removeLink(link));
        expect(getLinks(pixiGraph).size).toBe(1);
        expect(Array.from(getLinks(pixiGraph).values())[0].sourceId).toBe('b');
    });

    it('separates missing and empty labels in fromToLabel mode', () => {
        const { graph, pixiGraph } = createPixiGraph('fromToLabel');
        const missingLabelGroup = Array.from(getLinks(pixiGraph).values()).find(link => link.sourceId === 'a')!;
        const emptyLabelLink = graph.addLink('a', 'b', createLinkData('empty-label', ''));
        const emptyLabelGroup = Array.from(getLinks(pixiGraph).values()).find(link =>
            link.linkIds.includes(emptyLabelLink.id)
        );

        expect(emptyLabelGroup).toBeDefined();
        expect(emptyLabelGroup).not.toBe(missingLabelGroup);
        expect(emptyLabelGroup?.linkIds).toEqual([emptyLabelLink.id]);

        const missingLabelLink = graph.addLink('a', 'b', createLinkData('missing-label'));
        expect(missingLabelGroup.linkIds).toContain(missingLabelLink.id);
        expect(getLinks(pixiGraph).size).toBe(3);
    });

    it('dispatches link events with only the edges in the selected visual group', () => {
        const { container, pixiGraph } = createPixiGraph('fromTo');
        const forward = Array.from(getLinks(pixiGraph).values()).find(link => link.sourceId === 'a')!;
        let detail: LinkEventDetail | undefined;
        container.addEventListener('linktap', event => {
            detail = (event as CustomEvent<LinkEventDetail>).detail;
        });

        getLinkContainer(pixiGraph).emit('linktap', forward, {
            data: { originalEvent: new MouseEvent('click', { clientX: 12, clientY: 34 }) },
        });

        expect(detail).toMatchObject({
            sourceId: 'a',
            targetId: 'b',
            x: 12,
            y: 34,
            edges: [
                { data: { uuid: 'forward-one' } },
                { data: { uuid: 'forward-two' } },
            ],
        });
        expect(detail?.edges).toHaveLength(2);
    });

    it('keeps links separate in individual mode', () => {
        const { pixiGraph } = createPixiGraph('individual');

        expect(getLinks(pixiGraph).size).toBe(3);
    });
});
