import { Link, LinkId, Node, NodeId } from '../../src/plugins/ngraph';
import { TestContainer } from './pixi';

export class TestPixiNode extends TestContainer {
    id: NodeId;
    target: boolean;

    constructor(node: Node) {
        super();
        this.id = node.id;
        this.target = !!node.data.target;
    }

    update(): void {}
}

export class TestPixiLink extends TestContainer {
    id: string;
    sourceId: NodeId;
    targetId: NodeId;
    linkIds: LinkId[];
    laneIndex = 0;
    laneCount = 1;

    constructor(link: Link, key: string) {
        super();
        this.id = key;
        this.sourceId = link.fromId;
        this.targetId = link.toId;
        this.linkIds = [link.id];
    }

    addGraphLink(link: Link): void {
        if (!this.linkIds.includes(link.id)) this.linkIds.push(link.id);
    }

    removeGraphLink(link: Link): void {
        const index = this.linkIds.indexOf(link.id);
        if (index >= 0) this.linkIds.splice(index, 1);
        if (!this.linkIds.length) this.parent?.removeChild(this);
    }

    setLane(index: number, count: number): void {
        this.laneIndex = index;
        this.laneCount = count;
    }

    update(): void {}

    destroyLabel(): void {}
}
