<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import BlockList from '@/components/BlockList.vue';
import { createBlock, generateNqc, type Block } from '@/lib/nqc-blocks';
import { blocks as blocksRoute } from '@/routes';

defineOptions({
    layout: {
        breadcrumbs: [{ title: 'Block editor', href: blocksRoute() }],
    },
});

const blocks = ref<Block[]>([
    createBlock('motor'),
    createBlock('wait'),
    createBlock('tone'),
]);
const result = computed(() => {
    try {
        return { source: generateNqc(blocks.value), error: '' };
    } catch (error) {
        if (!(error instanceof Error)) throw error;
        return { source: '', error: error.message };
    }
});
</script>

<template>
    <div class="flex flex-1 flex-col gap-6 p-4 md:p-6">
        <Head title="Block editor" />
        <header>
            <h1 class="text-2xl font-semibold">Block editor</h1>
            <p class="mt-1 text-sm text-muted-foreground">
                Build a program by adding and ordering blocks. Times use
                hundredths of a second.
            </p>
        </header>
        <div class="grid gap-6 lg:grid-cols-2">
            <section class="space-y-4 rounded-xl border p-4">
                <h2 class="font-semibold">Program blocks</h2>
                <BlockList :blocks="blocks" />
            </section>
            <section class="space-y-4 rounded-xl border p-4">
                <h2 class="font-semibold">Generated NQC</h2>
                <p class="text-sm text-muted-foreground">
                    Source only; compilation and transfer to the RCX are not
                    included. Changes are not saved.
                </p>
                <p
                    v-if="result.error"
                    role="alert"
                    class="text-sm text-destructive"
                >
                    {{ result.error }}
                </p>
                <pre
                    v-else
                    class="overflow-auto rounded-lg bg-muted p-4 text-sm"
                ><code>{{ result.source }}</code></pre>
            </section>
        </div>
    </div>
</template>
