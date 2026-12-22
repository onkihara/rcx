import * as Blockly from 'blockly';
import type { Block } from './nqc-blocks';

Blockly.common.defineBlocksWithJsonArray([
    {
        type: 'nqc_main',
        message0: 'task main',
        message1: '%1',
        args1: [{ type: 'input_statement', name: 'BODY' }],
        colour: 210,
        tooltip: 'Connect the program blocks inside this task.',
    },
    {
        type: 'nqc_motor',
        message0: 'motor %1 %2',
        args0: [
            {
                type: 'field_dropdown',
                name: 'OUTPUT',
                options: [
                    ['A', 'OUT_A'],
                    ['B', 'OUT_B'],
                    ['C', 'OUT_C'],
                ],
            },
            {
                type: 'field_dropdown',
                name: 'ACTION',
                options: [
                    ['forward', 'forward'],
                    ['reverse', 'reverse'],
                    ['off', 'off'],
                ],
            },
        ],
        previousStatement: null,
        nextStatement: null,
        colour: 210,
    },
    {
        type: 'nqc_wait',
        message0: 'wait %1 hundredths of a second',
        args0: [
            {
                type: 'field_number',
                name: 'DURATION',
                value: 100,
                min: 0,
                max: 32767,
                precision: 1,
            },
        ],
        previousStatement: null,
        nextStatement: null,
        colour: 120,
    },
    {
        type: 'nqc_tone',
        message0: 'play tone %1 Hz for %2 hundredths of a second',
        args0: [
            {
                type: 'field_number',
                name: 'FREQUENCY',
                value: 440,
                min: 1,
                max: 32767,
                precision: 1,
            },
            {
                type: 'field_number',
                name: 'DURATION',
                value: 50,
                min: 0,
                max: 255,
                precision: 1,
            },
        ],
        previousStatement: null,
        nextStatement: null,
        colour: 290,
    },
    {
        type: 'nqc_repeat',
        message0: 'repeat %1 times',
        args0: [
            {
                type: 'field_number',
                name: 'COUNT',
                value: 2,
                min: 1,
                max: 32767,
                precision: 1,
            },
        ],
        message1: 'do %1',
        args1: [{ type: 'input_statement', name: 'BODY' }],
        previousStatement: null,
        nextStatement: null,
        colour: 40,
    },
]);

export const initialWorkspace = {
    blocks: {
        languageVersion: 0,
        blocks: [
            {
                type: 'nqc_main',
                x: 30,
                y: 30,
                inputs: {
                    BODY: {
                        block: {
                            type: 'nqc_motor',
                            next: {
                                block: {
                                    type: 'nqc_wait',
                                    next: { block: { type: 'nqc_tone' } },
                                },
                            },
                        },
                    },
                },
            },
        ],
    },
};

function readStatements(first: Blockly.Block | null): Block[] {
    const blocks: Block[] = [];

    for (let current = first; current; current = current.getNextBlock()) {
        if (!current.isEnabled()) continue;

        const id = current.id;
        switch (current.type) {
            case 'nqc_motor': {
                const output: unknown = current.getFieldValue('OUTPUT');
                const action: unknown = current.getFieldValue('ACTION');
                if (
                    (output !== 'OUT_A' &&
                        output !== 'OUT_B' &&
                        output !== 'OUT_C') ||
                    (action !== 'forward' &&
                        action !== 'reverse' &&
                        action !== 'off')
                ) {
                    throw new Error('Choose a valid motor output and action.');
                }
                blocks.push({ id, type: 'motor', output, action });
                break;
            }
            case 'nqc_wait':
                blocks.push({
                    id,
                    type: 'wait',
                    duration: String(current.getFieldValue('DURATION')),
                });
                break;
            case 'nqc_tone':
                blocks.push({
                    id,
                    type: 'tone',
                    frequency: String(current.getFieldValue('FREQUENCY')),
                    duration: String(current.getFieldValue('DURATION')),
                });
                break;
            case 'nqc_repeat':
                blocks.push({
                    id,
                    type: 'repeat',
                    count: String(current.getFieldValue('COUNT')),
                    children: readStatements(
                        current.getInputTargetBlock('BODY'),
                    ),
                });
                break;
            default:
                throw new Error(`Unsupported block: ${current.type}`);
        }
    }

    return blocks;
}

export function blocksFromWorkspace(workspace: Blockly.Workspace): Block[] {
    const roots = workspace.getTopBlocks(false);
    if (roots.length !== 1 || roots[0]?.type !== 'nqc_main') {
        throw new Error('Connect all blocks inside one task main block.');
    }
    if (!roots[0].isEnabled()) {
        throw new Error('Enable the task main block to generate NQC.');
    }

    return readStatements(roots[0].getInputTargetBlock('BODY'));
}
