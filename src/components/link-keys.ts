import { Link, NodeId } from '@/plugins/ngraph';
import { LinkMode } from '@/options';

type LinkIdentity = Pick<Link, 'id' | 'fromId' | 'toId' | 'data'>;

export function getVisualLinkKey(link: LinkIdentity, linkMode: LinkMode): string {
    if (linkMode === 'fromTo') {
        return JSON.stringify([
            'fromTo',
            encodeNodeId(link.fromId),
            encodeNodeId(link.toId),
        ]);
    }

    if (linkMode === 'fromToLabel') {
        const label = link.data.label === undefined
            ? ['undefined']
            : ['value', link.data.label];
        return JSON.stringify([
            'fromToLabel',
            encodeNodeId(link.fromId),
            encodeNodeId(link.toId),
            label,
        ]);
    }

    return JSON.stringify(['individual', link.id]);
}

export function getGeometricPairKey(sourceId: NodeId, targetId: NodeId): string {
    const source = encodeNodeId(sourceId);
    const target = encodeNodeId(targetId);
    const [first, second] = source < target ? [source, target] : [target, source];
    return JSON.stringify(['pair', first, second]);
}

function encodeNodeId(nodeId: NodeId): string {
    return JSON.stringify([typeof nodeId, String(nodeId)]);
}
