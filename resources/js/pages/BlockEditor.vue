<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import * as Blockly from 'blockly';
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { generateNqc } from '@/lib/nqc-blocks';
import { blocksFromWorkspace, initialWorkspace } from '@/lib/nqc-workspace';
import { blocks as blocksRoute } from '@/routes';

defineOptions({
    layout: {
        breadcrumbs: [{ title: 'Block editor', href: blocksRoute() }],
    },
});

const workspaceElement = ref<HTMLElement | null>(null);
const source = ref('');
const error = ref('');
let workspace: Blockly.WorkspaceSvg | undefined;
let resizeObserver: ResizeObserver | undefined;

function updateSource() {
    if (!workspace) return;
    try {
        source.value = generateNqc(blocksFromWorkspace(workspace));
        error.value = '';
    } catch (exception) {
        if (!(exception instanceof Error)) throw exception;
        source.value = '';
        error.value = exception.message;
    }
}

onMounted(() => {
    if (!workspaceElement.value) return;
    workspace = Blockly.inject(workspaceElement.value, {
        toolbox: {
            kind: 'categoryToolbox',
            contents: [
                {
                    kind: 'category',
                    name: 'Program',
                    colour: '210',
                    contents: [{ kind: 'block', type: 'nqc_main' }],
                },
                {
                    kind: 'category',
                    name: 'Motor',
                    colour: '210',
                    contents: [{ kind: 'block', type: 'nqc_motor' }],
                },
                {
                    kind: 'category',
                    name: 'Timing',
                    colour: '120',
                    contents: [
                        { kind: 'block', type: 'nqc_wait' },
                        { kind: 'block', type: 'nqc_tone' },
                    ],
                },
                {
                    kind: 'category',
                    name: 'Control',
                    colour: '40',
                    contents: [{ kind: 'block', type: 'nqc_repeat' }],
                },
            ],
        },
        maxInstances: { nqc_main: 1 },
        trashcan: true,
        scrollbars: true,
    });
    Blockly.serialization.workspaces.load(initialWorkspace, workspace);
    workspace.addChangeListener(updateSource);
    updateSource();
    resizeObserver = new ResizeObserver(() => {
        if (workspace) Blockly.svgResize(workspace);
    });
    resizeObserver.observe(workspaceElement.value);
});

onBeforeUnmount(() => {
    resizeObserver?.disconnect();
    workspace?.dispose();
    workspace = undefined;
});
</script>

<template>
    <div class="flex flex-1 flex-col gap-6 p-4 md:p-6">
        <Head title="Block editor" />
        <header>
            <h1 class="text-2xl font-semibold">Block editor</h1>
            <p class="mt-1 text-sm text-muted-foreground">
                Drag blocks into task main. Times use hundredths of a second.
            </p>
        </header>
        <div class="grid gap-6 lg:grid-cols-2">
            <section class="space-y-4 rounded-xl border p-4">
                <h2 class="font-semibold">Program blocks</h2>
                <div
                    ref="workspaceElement"
                    class="h-[32rem] w-full overflow-hidden rounded-lg border"
                    aria-label="Blockly program workspace"
                />
            </section>
            <section class="space-y-4 rounded-xl border p-4">
                <h2 class="font-semibold">Generated NQC</h2>
                <p class="text-sm text-muted-foreground">
                    Source only; compilation and transfer to the RCX are not
                    included. Changes are not saved.
                </p>
                <p v-if="error" role="alert" class="text-sm text-destructive">
                    {{ error }}
                </p>
                <pre
                    v-else
                    class="overflow-auto rounded-lg bg-muted p-4 text-sm"
                ><code>{{ source }}</code></pre>
            </section>
        </div>
    </div>
</template>
