import { Link, LinkData } from '@/plugins/ngraph';
import { getGeometricPairKey, getVisualLinkKey } from '@/components/link-keys';

function createLink(
    id: string,
    fromId: string | number,
    toId: string | number,
    label?: string
): Link {
    const data: LinkData = { uuid: id, groupId: 'group' };
    if (label !== undefined) data.label = label;
    return { id, fromId, toId, data };
}

describe('visual link keys', () => {
    it('groups links by directed, type-preserving endpoints in fromTo mode', () => {
        const first = getVisualLinkKey(createLink('1', 'a', 'b'), 'fromTo');
        const parallel = getVisualLinkKey(createLink('2', 'a', 'b'), 'fromTo');

        expect(first).toBe(parallel);
        expect(first).not.toBe(getVisualLinkKey(createLink('3', 'b', 'a'), 'fromTo'));
        expect(first).not.toBe(getVisualLinkKey(createLink('4', 1, 'b'), 'fromTo'));
    });

    it('does not collide when endpoint IDs contain separators', () => {
        const first = getVisualLinkKey(createLink('1', 'a', 'b>c'), 'fromTo');
        const second = getVisualLinkKey(createLink('2', 'a>b', 'c'), 'fromTo');

        expect(first).not.toBe(second);
    });

    it('distinguishes missing and empty labels in fromToLabel mode', () => {
        const missing = getVisualLinkKey(createLink('1', 'a', 'b'), 'fromToLabel');
        const empty = getVisualLinkKey(createLink('2', 'a', 'b', ''), 'fromToLabel');

        expect(missing).not.toBe(empty);
        expect(getVisualLinkKey(createLink('3', 'a', 'b', 'same'), 'fromToLabel')).toBe(
            getVisualLinkKey(createLink('4', 'a', 'b', 'same'), 'fromToLabel')
        );
    });

    it('keeps individual links separate by link ID', () => {
        expect(getVisualLinkKey(createLink('1', 'a', 'b'), 'individual')).not.toBe(
            getVisualLinkKey(createLink('2', 'a', 'b'), 'individual')
        );
    });
});

describe('geometric link pair keys', () => {
    it('canonicalizes direction while preserving endpoint ID types', () => {
        expect(getGeometricPairKey('a', 'b')).toBe(getGeometricPairKey('b', 'a'));
        expect(getGeometricPairKey(1, 2)).not.toBe(getGeometricPairKey('1', '2'));
    });

    it('does not collide for IDs containing separator characters', () => {
        expect(getGeometricPairKey('a', 'b\u0000c')).not.toBe(
            getGeometricPairKey('a\u0000b', 'c')
        );
    });
});
