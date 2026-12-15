import { GraphConfig } from '@/options';
import { Graph, Layout, Link, LinkData, LinkId, NodeData, Vector } from '@/plugins/ngraph';
import { Container, Graphics, InteractionEvent, Polygon, Text } from '@/plugins/pixijs';

export class PixiLink extends Graphics {
    id: string;
    sourceId: string | number;
    targetId: string | number;
    linkIds: LinkId[];

    laneIndex = 0;
    laneCount = 1;

    private config: Pick<
        GraphConfig,
        | 'arrowColor'
        | 'arrowSize'
        | 'lineHitWidth'
        | 'nodeRadius'
        | 'selfLinkDistance'
        | 'selfLinkRadius'
        | 'linkCurveSpacing'
        | 'nodeSize'
        | 'showLinkLabels'
        | 'linkLabelFontFamily'
        | 'linkLabelFontSize'
        | 'linkLabelColor'
        | 'linkLabelStrokeColor'
        | 'linkLabelBackgroundColor'
        | 'linkLabelTransform'
    >;
    private layout: Layout<Graph<NodeData, LinkData>>;
    private hitAreaPolygon: Polygon;
    private readonly _selfLink: boolean;
    private labelContainer?: Container;
    private labelBackground?: Graphics;
    private labelText?: Text;
    private labelContent = '';
    private readonly labelLayer: Container;

    constructor(
        graphLink: Link,
        visualKey: string,
        layout: Layout<Graph<NodeData, LinkData>>,
        config: GraphConfig,
        labelLayer: Container
    ) {
        super();
        this.id = visualKey;
        this.sourceId = graphLink.fromId;
        this.targetId = graphLink.toId;
        this.linkIds = [graphLink.id];
        this.layout = layout;
        this.labelLayer = labelLayer;
        this.config = (({
            arrowColor,
            arrowSize,
            lineHitWidth,
            nodeRadius,
            selfLinkDistance,
            selfLinkRadius,
            linkCurveSpacing,
            nodeSize,
            showLinkLabels,
            linkLabelFontFamily,
            linkLabelFontSize,
            linkLabelColor,
            linkLabelStrokeColor,
            linkLabelBackgroundColor,
            linkLabelTransform,
        }) => ({
            arrowColor,
            arrowSize,
            lineHitWidth,
            nodeRadius,
            selfLinkDistance,
            selfLinkRadius,
            linkCurveSpacing,
            nodeSize,
            showLinkLabels,
            linkLabelFontFamily,
            linkLabelFontSize,
            linkLabelColor,
            linkLabelStrokeColor,
            linkLabelBackgroundColor,
            linkLabelTransform,
        }))(config);
        this._selfLink = graphLink.fromId === graphLink.toId;
        this.interactive = true;
        this.buttonMode = true;
        this.hitAreaPolygon = new Polygon();
        this.hitArea = this.hitAreaPolygon;
        this.on('pointerup', (event: InteractionEvent) => this.onPointerUp(event));
        this.updateLinkLabel();
    }

    get selfLink(): boolean {
        return this._selfLink;
    }

    addGraphLink(graphLink: Link): void {
        if (!this.linkIds.includes(graphLink.id)) {
            this.linkIds.push(graphLink.id);
            this.updateLinkLabel();
        }
    }

    removeGraphLink(graphLink: Link): boolean {
        const index = this.linkIds.indexOf(graphLink.id);
        if (index >= 0) {
            this.linkIds.splice(index, 1);
            this.updateLinkLabel();
        }
        if (!this.linkIds.length) {
            this.parent?.removeChild(this);
            return true;
        }
        return false;
    }

    destroyLabel(): void {
        if (!this.labelContainer) return;
        this.labelContainer.parent?.removeChild(this.labelContainer);
        this.labelContainer.destroy({ children: true });
        this.labelContainer = undefined;
        this.labelBackground = undefined;
        this.labelText = undefined;
        this.labelContent = '';
    }

    setLane(laneIndex: number, laneCount: number): void {
        this.laneIndex = laneIndex;
        this.laneCount = laneCount;
    }

    update(): void {
        this.calculateAndDraw();
    }

    private onPointerUp(event: InteractionEvent): void {
        const type = event.data.button === 2 ? 'linkrighttap' : event.data.button === 0 ? 'linktap' : undefined;
        if (type) this.parent?.emit(type, this, event);
    }

    private calculateAndDraw(): void {
        const firstLink = this.layout.graph.getLinkById(this.linkIds[0]);
        if (!firstLink) return;

        const fromPosition = this.layout.getLinkPosition(firstLink.id)?.from;
        const toPosition = this.layout.getLinkPosition(firstLink.id)?.to;
        if (!fromPosition || !toPosition) return;

        this.clear();
        this.hitAreaPolygon.points.splice(0);

        if (this._selfLink) {
            this.drawSelfLink(fromPosition);
            return;
        }

        let from = { x: fromPosition.x, y: fromPosition.y };
        let to = { x: toPosition.x, y: toPosition.y };
        const canonicalSource = String(this.sourceId) < String(this.targetId)
            ? this.sourceId
            : this.targetId;
        const canonicalTarget = String(this.sourceId) < String(this.targetId)
            ? this.targetId
            : this.sourceId;
        const canonicalFrom = this.layout.getNodePosition(canonicalSource);
        const canonicalTo = this.layout.getNodePosition(canonicalTarget);
        const canonicalDx = canonicalTo.x - canonicalFrom.x;
        const canonicalDy = canonicalTo.y - canonicalFrom.y;
        const canonicalDistance = Math.sqrt(canonicalDx * canonicalDx + canonicalDy * canonicalDy);
        if (canonicalDistance === 0) {
            if (this.labelContainer) this.labelContainer.visible = false;
            return;
        }

        const canonicalUnitX = canonicalDx / canonicalDistance;
        const canonicalUnitY = canonicalDy / canonicalDistance;
        const normalX = -canonicalUnitY;
        const normalY = canonicalUnitX;
        const lane = this.laneIndex - (this.laneCount - 1) / 2;
        const spacing = this.config.linkCurveSpacing ?? Math.max(this.config.nodeSize * 0.35, 10);
        const offset = lane * spacing;
        const control = {
            x: (from.x + to.x) / 2 + normalX * offset * 2,
            y: (from.y + to.y) / 2 + normalY * offset * 2,
        };

        from = this.intersectStartNode(from, control, this.config.nodeRadius);
        to = this.intersectEndNode(to, control, this.config.nodeRadius);

        this.lineStyle(1, 0x000000, 0.3);
        this.moveTo(from.x, from.y);
        this.quadraticCurveTo(control.x, control.y, to.x, to.y);

        const arrowAngle = Math.atan2(to.y - control.y, to.x - control.x);
        const arrowStart = to;
        const left = {
            x: arrowStart.x - Math.cos(arrowAngle - Math.PI / 9) * this.config.arrowSize,
            y: arrowStart.y - Math.sin(arrowAngle - Math.PI / 9) * this.config.arrowSize,
        };
        const right = {
            x: arrowStart.x - Math.cos(arrowAngle + Math.PI / 9) * this.config.arrowSize,
            y: arrowStart.y - Math.sin(arrowAngle + Math.PI / 9) * this.config.arrowSize,
        };
        this.moveTo(arrowStart.x, arrowStart.y);
        this.lineStyle(0);
        this.beginFill(this.config.arrowColor);
        this.lineTo(left.x, left.y);
        this.lineTo(right.x, right.y);
        this.closePath();
        this.endFill();

        this.updateHitArea(from, control, to);
        this.updateLabelPosition({
            x: (from.x + 2 * control.x + to.x) / 4,
            y: (from.y + 2 * control.y + to.y) / 4,
        }, Math.atan2(to.y - from.y, to.x - from.x), this.getCurveLength(from, control, to));
    }

    private intersectStartNode(center: Vector, control: Vector, radius: number): Vector {
        const dx = control.x - center.x;
        const dy = control.y - center.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (!distance) return { x: center.x, y: center.y };
        return {
            x: center.x + (dx / distance) * radius,
            y: center.y + (dy / distance) * radius,
        };
    }

    private intersectEndNode(center: Vector, control: Vector, radius: number): Vector {
        const dx = center.x - control.x;
        const dy = center.y - control.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (!distance) return { x: center.x, y: center.y };
        return {
            x: center.x - (dx / distance) * radius,
            y: center.y - (dy / distance) * radius,
        };
    }

    private drawSelfLink(position: Vector): void {
        const lane = this.laneIndex + (this.laneCount - 1) / 2;
        const laneSpacing = this.config.linkCurveSpacing ?? Math.max(this.config.nodeSize * 0.35, 10);
        const radius = Math.max(this.config.nodeRadius * 1.5, this.config.selfLinkDistance / 2) + lane * laneSpacing;
        const cx = position.x - radius;
        const cy = position.y;
        this.lineStyle(1, 0x000000, 0.3);
        this.drawCircle(cx, cy, radius);
        this.lineStyle(0);
        this.beginFill(this.config.arrowColor);
        this.drawCircle(cx - radius, cy, radius * 0.08);
        this.endFill();

        this.hitAreaPolygon.points.push(
            cx - radius, cy - radius,
            cx + radius, cy - radius,
            cx + radius, cy + radius,
            cx - radius, cy + radius
        );
        this.updateLabelPosition(
            { x: cx, y: cy - radius },
            0,
            Math.max(0, radius * 2 - this.config.arrowSize * 2)
        );
    }

    private updateLinkLabel(): void {
        if (!this.config.showLinkLabels) return;

        const labels = this.linkIds.reduce<string[]>((result, id) => {
            const link = this.layout.graph.getLinkById(id);
            if (!link || link.data.label === undefined || link.data.label.length === 0) return result;
            const label = this.config.linkLabelTransform
                ? this.config.linkLabelTransform(link.data.label)
                : link.data.label;
            if (label.length) result.push(label);
            return result;
        }, []);
        const content = Array.from(new Set(labels)).sort().join(' · ');
        if (!content) {
            if (this.labelText) {
                this.destroyLabel();
            }
            this.labelContent = '';
            return;
        }

        if (!this.labelText) {
            this.labelContainer = new Container();
            this.labelBackground = new Graphics();
            this.labelText = new Text(content, {
                fontFamily: this.config.linkLabelFontFamily,
                fontSize: this.config.linkLabelFontSize,
                fill: this.config.linkLabelColor,
                align: 'center',
                stroke: this.config.linkLabelStrokeColor,
                strokeThickness: 2,
            });
            this.labelText.anchor.set(0.5);
            this.labelText.resolution = 2;
            this.labelContainer.addChild(this.labelBackground, this.labelText);
            this.labelLayer.addChild(this.labelContainer);
        } else if (content !== this.labelContent) {
            this.labelText.text = content;
        }

        this.labelContent = content;
        this.updateLabelBackground();
    }

    private updateLabelPosition(position: Vector, angle: number, availableWidth: number): void {
        if (!this.labelText || !this.labelContainer) return;
        if (angle > Math.PI / 2) angle -= Math.PI;
        else if (angle < -Math.PI / 2) angle += Math.PI;
        this.labelContainer.position.set(position.x, position.y);
        this.labelContainer.rotation = angle;
        this.labelContainer.scale.x = 1;
        const labelWidth = this.labelText.width;
        const widthRatio = labelWidth ? availableWidth / labelWidth : 0;
        this.labelContainer.visible = widthRatio >= 0.65;
        if (this.labelContainer.visible && widthRatio < 1) {
            this.labelContainer.scale.x = widthRatio;
        }
    }

    private updateLabelBackground(): void {
        if (!this.labelText || !this.labelBackground) return;
        const padding = 2;
        this.labelBackground.clear();
        this.labelBackground.beginFill(this.config.linkLabelBackgroundColor);
        this.labelBackground.drawRect(
            -this.labelText.width / 2 - padding,
            -this.labelText.height / 2 - padding,
            this.labelText.width + padding * 2,
            this.labelText.height + padding * 2
        );
        this.labelBackground.endFill();
    }

    private getCurveLength(from: Vector, control: Vector, to: Vector): number {
        let length = 0;
        let previous = from;
        const steps = 12;
        for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            const oneMinusT = 1 - t;
            const current = {
                x: oneMinusT * oneMinusT * from.x + 2 * oneMinusT * t * control.x + t * t * to.x,
                y: oneMinusT * oneMinusT * from.y + 2 * oneMinusT * t * control.y + t * t * to.y,
            };
            const dx = current.x - previous.x;
            const dy = current.y - previous.y;
            length += Math.sqrt(dx * dx + dy * dy);
            previous = current;
        }
        return Math.max(0, length - this.config.arrowSize * 2);
    }

    private updateHitArea(from: Vector, control: Vector, to: Vector): void {
        const points: Vector[] = [];
        const steps = 12;
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const oneMinusT = 1 - t;
            points.push({
                x: oneMinusT * oneMinusT * from.x + 2 * oneMinusT * t * control.x + t * t * to.x,
                y: oneMinusT * oneMinusT * from.y + 2 * oneMinusT * t * control.y + t * t * to.y,
            });
        }

        const left: number[] = [];
        const right: number[] = [];
        const width = this.config.lineHitWidth;
        points.forEach((point, index) => {
            const previous = points[Math.max(0, index - 1)];
            const next = points[Math.min(points.length - 1, index + 1)];
            const tangentX = next.x - previous.x;
            const tangentY = next.y - previous.y;
            const length = Math.sqrt(tangentX * tangentX + tangentY * tangentY) || 1;
            const normalX = -tangentY / length * width;
            const normalY = tangentX / length * width;
            left.push(point.x + normalX, point.y + normalY);
            right.unshift(point.x - normalX, point.y - normalY);
        });

        this.hitAreaPolygon.points.push(...left, ...right);
    }
}
