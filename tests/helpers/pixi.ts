export class TestContainer {
    children: TestContainer[] = [];
    parent?: TestContainer;
    listeners: Record<string, Array<(...args: any[]) => void>> = {};
    position = { x: 0, y: 0 };
    scale = { x: 1, y: 1 };
    interactive = false;

    on(event: string, listener: (...args: any[]) => void): void {
        this.listeners[event] = this.listeners[event] || [];
        this.listeners[event].push(listener);
    }

    emit(event: string, ...args: any[]): void {
        (this.listeners[event] || []).forEach(listener => listener(...args));
    }

    addChild(...children: TestContainer[]): TestContainer {
        children.forEach(child => {
            child.parent = this;
            this.children.push(child);
            this.emit('childAdded', child);
        });
        return children[0];
    }

    removeChild(child: TestContainer): TestContainer {
        const index = this.children.indexOf(child);
        if (index >= 0) {
            this.children.splice(index, 1);
            this.emit('childRemoved', child);
            child.parent = undefined;
            this.emit('removedFrom', child);
        }
        return child;
    }

    destroy(): void {}
}

export class TestApplication {
    stage = new TestContainer();
    view = document.createElement('canvas');
    ticker = { add: (_callback: () => void) => undefined };
    renderer = { plugins: { interaction: { on: (_event: string, _callback: () => void) => undefined } } };
    resizeTo?: HTMLElement | Window;

    render(): void {}
}

export class TestTexture {
    static from(_image: string): TestTexture {
        return new TestTexture();
    }
}
