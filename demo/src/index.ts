import '../../src/index';
import createGraph from '../../src/connexio';
import type { LinkMode } from '../../src/options';
import { sample, sampleFixed, addSample } from './sample';

const mode: 'force' | 'fixed' = 'force';
const data = {
    force: sample,
    fixed: sampleFixed
};

const params = new URLSearchParams(window.location.search);
const linkMode = (params.get('linkMode') as LinkMode | null) ?? 'individual';
const linkModeElem = document.getElementById('linkMode') as HTMLSelectElement;
linkModeElem.value = linkMode;
const showLinkLabelsElem = document.getElementById('showLinkLabels') as HTMLInputElement;
showLinkLabelsElem.checked = params.get('showLinkLabels') !== 'false';
const linkLabelFontFamilyElem = document.getElementById('linkLabelFontFamily') as HTMLSelectElement;
linkLabelFontFamilyElem.value = params.get('linkLabelFontFamily') || 'Arial';
const linkLabelFontSizeElem = document.getElementById('linkLabelFontSize') as HTMLInputElement;
const requestedFontSize = Number(params.get('linkLabelFontSize'));
const linkLabelFontSize = Number.isFinite(requestedFontSize) && requestedFontSize >= 8 && requestedFontSize <= 32
    ? requestedFontSize
    : 14;
linkLabelFontSizeElem.value = String(linkLabelFontSize);
const linkLabelBackgroundElem = document.getElementById('linkLabelBackgroundColor') as HTMLSelectElement;
const requestedBackground = params.get('linkLabelBackgroundColor') || 'default';
const validBackground = ['default', 'ffffff', '000000', 'ffeb3b'].includes(requestedBackground)
    ? requestedBackground
    : 'default';
linkLabelBackgroundElem.value = validBackground;
const linkLabelBackgroundColor = validBackground === 'default' ? null : parseInt(validBackground, 16);

const reloadWithCurrentOptions = () => {
    params.set('linkMode', linkModeElem.value);
    params.set('showLinkLabels', String(showLinkLabelsElem.checked));
    params.set('linkLabelFontFamily', linkLabelFontFamilyElem.value);
    params.set('linkLabelFontSize', linkLabelFontSizeElem.value);
    params.set('linkLabelBackgroundColor', linkLabelBackgroundElem.value);
    window.location.search = params.toString();
};
linkModeElem.addEventListener('change', reloadWithCurrentOptions);
showLinkLabelsElem.addEventListener('change', reloadWithCurrentOptions);
linkLabelFontFamilyElem.addEventListener('change', reloadWithCurrentOptions);
linkLabelFontSizeElem.addEventListener('change', reloadWithCurrentOptions);
linkLabelBackgroundElem.addEventListener('change', reloadWithCurrentOptions);

const graph = createGraph(document.body, {
    labelTransform: label => label.split(' ')[0],
    layout: mode,
    linkMode,
    showLinkLabels: showLinkLabelsElem.checked,
    linkLabelFontFamily: linkLabelFontFamilyElem.value,
    linkLabelFontSize,
    linkLabelBackgroundColor
});
document.body.style.height = '100vh';
document.body.style.margin = '0';

const labelElem = document.getElementById('label')!;
document.body.addEventListener('nodetap', e => {
    labelElem.style.visibility = 'visible';
    (labelElem.children[0] as HTMLElement).innerText = e.detail.data.label || '';
    // elem.innerText = e.detail.data.label || '';
    (labelElem.children[1] as HTMLElement).dataset.nodeid = `${e.detail.id}`;
    (labelElem.children[1] as HTMLElement).innerText = 'X';
    labelElem.style.left = e.detail.x + 10 + 'px';
    labelElem.style.top = e.detail.y + 10 + 'px';
});
document.oncontextmenu = () => (false);
document.body.addEventListener('noderighttap', e => {
    console.log(e.detail);
});
document.body.addEventListener('linktap', e => {
    const ids = e.detail.edges.map(edge => edge.id).join(', ');
    console.log('linktap', e.detail, `Link IDs: ${ids}`);
});
document.body.addEventListener('linkrighttap', e => {
    console.log('linkrighttap', e.detail);
});
for (const evt of ['bgtap', 'graphdrag', 'graphzoom']) {
    document.body.addEventListener(evt, _ => {
        labelElem.style.visibility = 'hidden';
    });
}

const nodeTransformer = (node: typeof sample.nodes[0]) => {
    let data: any = {};
    if (node.position) {
        data.position = {
            x: node.position[0],
            y: node.position[1]
        }
    }
    return {
        id: node.id,
        data: {
            type: node.type,
            label: node.label,
            target: node.id === 1 || undefined,
            ...data
        },
    };
};

const linkTransformer = (link: typeof sample.links[0]) => {
    return {
        fromId: link.sourceId,
        toId: link.targetId,
        data: {
            label: link.label,
            fromName: link.source,
            toName: link.target,
        },
    };
};

const btnAdd = document.getElementById('btnAdd');
btnAdd!.addEventListener('click', _ => {
    graph.addData(addSample, {
        nodeTransformer,
        linkTransformer,
    });
});

const btnRemove = document.getElementById('btnRemove');
btnRemove!.addEventListener('click', _ => {
    const nodeId = parseInt(btnRemove?.dataset.nodeid || '');
    graph.removeNode(nodeId);
    labelElem.style.visibility = 'hidden';
});

graph.initGraph(data[mode], {
    nodeTransformer,
    linkTransformer,
});
