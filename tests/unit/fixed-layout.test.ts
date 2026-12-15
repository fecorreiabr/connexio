import createNgraph from 'ngraph.graph';
import createLayout from '@/layout/fixed-layout';
import { Graph, LinkData, NodeData, Vector } from '@/plugins/ngraph';

type PositionedNodeData = NodeData & { position?: Vector };

function createGraph() {
    return createNgraph<PositionedNodeData, LinkData>({ multigraph: true });
}

describe('fixed layout', () => {
    it('preserves provided positions and defaults missing positions to the origin', () => {
        const graph = createGraph();
        graph.addNode('positioned', { type: 'service', position: { x: 5, y: 8 } });
        graph.addNode('origin', { type: 'service' });

        const layout = createLayout(graph as Graph<PositionedNodeData, LinkData>);

        expect(layout.getNodePosition('positioned')).toEqual({ x: 5, y: 8 });
        expect(layout.getNodePosition('origin')).toEqual({ x: 0, y: 0 });
        expect(layout.isNodePinned(graph.getNode('positioned')!)).toBe(true);
    });

    it('reflects node movement in link positions and initializes links added later', () => {
        const graph = createGraph();
        graph.addNode('a', { type: 'service', position: { x: 1, y: 2 } });
        graph.addNode('b', { type: 'database', position: { x: 7, y: 9 } });
        const layout = createLayout(graph as Graph<PositionedNodeData, LinkData>);

        const firstLink = graph.addLink('a', 'b', { uuid: 'first', groupId: 'pair' });
        expect(layout.getLinkPosition(firstLink.id)).toEqual({
            from: { x: 1, y: 2 },
            to: { x: 7, y: 9 },
        });

        layout.setNodePosition('a', 3, 4);
        expect(layout.getLinkPosition(firstLink.id)?.from).toEqual({ x: 3, y: 4 });
    });

    it('reinitializes positions after a node is removed and added again', () => {
        const graph = createGraph();
        graph.addNode('a', { type: 'service', position: { x: 1, y: 2 } });
        graph.addNode('b', { type: 'database', position: { x: 7, y: 9 } });
        const layout = createLayout(graph as Graph<PositionedNodeData, LinkData>);

        graph.removeNode('b');
        graph.addNode('b', { type: 'database', position: { x: 11, y: 13 } });
        const link = graph.addLink('a', 'b', { uuid: 'replacement', groupId: 'pair' });

        expect(layout.getLinkPosition(link.id)?.to).toEqual({ x: 11, y: 13 });
    });
});
