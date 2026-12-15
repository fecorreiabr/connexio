import { createConfig, defaultOptions } from '@/options';

describe('createConfig', () => {
    it('uses the public defaults and derives dimensions from nodeSize', () => {
        const config = createConfig();

        expect(config.layout).toBe('force');
        expect(config.linkMode).toBe('individual');
        expect(config.showLinkLabels).toBe(false);
        expect(config.nodeSize).toBe(40);
        expect(config.nodeRadius).toBe(20);
        expect(config.arrowSize).toBe(40 / 3);
        expect(config.selfLinkRadius).toBe(5);
        expect(config.selfLinkDistance).toBe(80);
        expect(config.nodeIconSize).toBe(20);
        expect(config.lineHitWidth).toBeCloseTo((40 / 3) * 0.68404028665);
        expect(config.arrowColor).toBe(0xababab);
    });

    it('inherits link label styles and derives geometry from custom options', () => {
        const config = createConfig({
            nodeSize: 24,
            fontFamily: 'Verdana',
            fontSize: 16,
            fontColor: 0x112233,
            fontStrokeColor: 0x445566,
            backgroundColor: 0x778899,
        });

        expect(config.linkLabelFontFamily).toBe('Verdana');
        expect(config.linkLabelFontSize).toBe(16);
        expect(config.linkLabelColor).toBe(0x112233);
        expect(config.linkLabelStrokeColor).toBe(0x445566);
        expect(config.linkLabelBackgroundColor).toBe(0x778899);
        expect(config.nodeRadius).toBe(12);
        expect(config.arrowSize).toBe(8);
        expect(config.selfLinkRadius).toBe(3);
        expect(config.selfLinkDistance).toBe(48);
        expect(config.nodeIconSize).toBe(12);
    });

    it('preserves explicit zero-valued link label styles', () => {
        const config = createConfig({
            linkLabelFontSize: 0,
            linkLabelColor: 0,
            linkLabelStrokeColor: 0,
            linkLabelBackgroundColor: 0,
        });

        expect(config.linkLabelFontSize).toBe(0);
        expect(config.linkLabelColor).toBe(0);
        expect(config.linkLabelStrokeColor).toBe(0);
        expect(config.linkLabelBackgroundColor).toBe(0);
    });

    it('does not mutate the exported defaults', () => {
        const originalNodeSize = defaultOptions.nodeSize;
        createConfig({ nodeSize: 12, layout: 'fixed' });

        expect(defaultOptions.nodeSize).toBe(originalNodeSize);
        expect(defaultOptions.layout).toBe('force');
    });

    it('calculates arrow color independently for each RGB channel', () => {
        const config = createConfig({ backgroundColor: 0x010000 });

        expect(config.arrowColor).toBe(0);
    });
});
