<script setup lang="ts">
import { createBlock, type Block, type BlockType } from '@/lib/nqc-blocks';

defineProps<{ blocks: Block[] }>();

const blockTypes: { type: BlockType; label: string }[] = [
    { type: 'motor', label: 'Motor' },
    { type: 'wait', label: 'Wait' },
    { type: 'tone', label: 'Tone' },
    { type: 'repeat', label: 'Repeat' },
];

function move(blocks: Block[], index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const [block] = blocks.splice(index, 1);
    if (block) blocks.splice(target, 0, block);
}
</script>

<template>
    <div class="space-y-3">
        <div
            v-for="(block, index) in blocks"
            :key="block.id"
            class="rounded-lg border bg-background p-3"
        >
            <div class="flex flex-wrap items-end gap-3">
                <template v-if="block.type === 'motor'">
                    <label class="grid gap-1 text-sm">
                        Motor output
                        <select
                            v-model="block.output"
                            class="rounded border bg-background p-2"
                        >
                            <option value="OUT_A">A</option>
                            <option value="OUT_B">B</option>
                            <option value="OUT_C">C</option>
                        </select>
                    </label>
                    <label class="grid gap-1 text-sm">
                        Action
                        <select
                            v-model="block.action"
                            class="rounded border bg-background p-2"
                        >
                            <option value="forward">Forward</option>
                            <option value="reverse">Reverse</option>
                            <option value="off">Off</option>
                        </select>
                    </label>
                </template>
                <label
                    v-else-if="block.type === 'wait'"
                    class="grid gap-1 text-sm"
                >
                    Wait (1/100 seconds)
                    <input
                        v-model.number="block.duration"
                        type="number"
                        min="0"
                        max="255"
                        step="1"
                        class="w-32 rounded border bg-background p-2"
                    />
                </label>
                <template v-else-if="block.type === 'tone'">
                    <label class="grid gap-1 text-sm">
                        Frequency (Hz)
                        <input
                            v-model.number="block.frequency"
                            type="number"
                            min="1"
                            max="32767"
                            step="1"
                            class="w-32 rounded border bg-background p-2"
                        />
                    </label>
                    <label class="grid gap-1 text-sm">
                        Duration (1/100 seconds)
                        <input
                            v-model.number="block.duration"
                            type="number"
                            min="0"
                            max="32767"
                            step="1"
                            class="w-32 rounded border bg-background p-2"
                        />
                    </label>
                </template>
                <label v-else class="grid gap-1 text-sm">
                    Repeat count
                    <input
                        v-model.number="block.count"
                        type="number"
                        min="1"
                        max="32767"
                        step="1"
                        class="w-32 rounded border bg-background p-2"
                    />
                </label>

                <div class="ml-auto flex gap-2 text-sm">
                    <button
                        type="button"
                        class="rounded border px-2 py-1 disabled:opacity-40"
                        :disabled="index === 0"
                        :aria-label="`Move block ${index + 1} up`"
                        @click="move(blocks, index, -1)"
                    >
                        Up
                    </button>
                    <button
                        type="button"
                        class="rounded border px-2 py-1 disabled:opacity-40"
                        :disabled="index === blocks.length - 1"
                        :aria-label="`Move block ${index + 1} down`"
                        @click="move(blocks, index, 1)"
                    >
                        Down
                    </button>
                    <button
                        type="button"
                        class="rounded border px-2 py-1"
                        :aria-label="`Remove block ${index + 1}`"
                        @click="blocks.splice(index, 1)"
                    >
                        Remove
                    </button>
                </div>
            </div>
            <div v-if="block.type === 'repeat'" class="mt-3 border-l-2 pl-4">
                <p class="mb-2 text-sm text-muted-foreground">
                    Repeat these blocks:
                </p>
                <BlockList :blocks="block.children" />
            </div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
            <span class="text-sm text-muted-foreground">Add block:</span>
            <button
                v-for="item in blockTypes"
                :key="item.type"
                type="button"
                class="rounded-md border px-3 py-1 text-sm hover:bg-muted"
                @click="blocks.push(createBlock(item.type))"
            >
                {{ item.label }}
            </button>
        </div>
    </div>
</template>
