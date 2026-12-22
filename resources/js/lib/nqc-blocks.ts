export type NumericInput = number | string;
export type BlockType = 'motor' | 'wait' | 'tone' | 'repeat';

type BlockBase = { id: string };
export type Block =
    | (BlockBase & {
          type: 'motor';
          output: 'OUT_A' | 'OUT_B' | 'OUT_C';
          action: 'forward' | 'reverse' | 'off';
      })
    | (BlockBase & { type: 'wait'; duration: NumericInput })
    | (BlockBase & {
          type: 'tone';
          frequency: NumericInput;
          duration: NumericInput;
      })
    | (BlockBase & {
          type: 'repeat';
          count: NumericInput;
          children: Block[];
      });

let nextId = 0;

export function createBlock(type: BlockType): Block {
    const id = String(nextId++);

    switch (type) {
        case 'motor':
            return { id, type, output: 'OUT_A', action: 'forward' };
        case 'wait':
            return { id, type, duration: 100 };
        case 'tone':
            return { id, type, frequency: 440, duration: 50 };
        case 'repeat':
            return { id, type, count: 2, children: [] };
    }
}

function integer(
    value: NumericInput,
    label: string,
    minimum: number,
    maximum = 32767,
): number {
    if (
        value === '' ||
        !Number.isInteger(Number(value)) ||
        Number(value) < minimum ||
        Number(value) > maximum
    ) {
        throw new Error(
            `${label} must be an integer from ${minimum} to ${maximum}.`,
        );
    }

    return Number(value);
}

function generateStatements(blocks: Block[], depth: number): string {
    const indent = '    '.repeat(depth);

    return blocks
        .map((block) => {
            switch (block.type) {
                case 'motor': {
                    const actions = {
                        forward: 'OnFwd',
                        reverse: 'OnRev',
                        off: 'Off',
                    };
                    const action = actions[block.action];
                    if (
                        !action ||
                        !['OUT_A', 'OUT_B', 'OUT_C'].includes(block.output)
                    ) {
                        throw new Error(
                            'Choose a valid motor output and action.',
                        );
                    }
                    return `${indent}${action}(${block.output});\n`;
                }
                case 'wait':
                    return `${indent}Wait(${integer(block.duration, 'Wait duration', 0)});\n`;
                case 'tone':
                    return `${indent}PlayTone(${integer(block.frequency, 'Tone frequency', 1)}, ${integer(block.duration, 'Tone duration', 0, 255)});\n`;
                case 'repeat':
                    return `${indent}repeat (${integer(block.count, 'Repeat count', 1)}) {\n${generateStatements(block.children, depth + 1)}${indent}}\n`;
            }
        })
        .join('');
}

export function generateNqc(blocks: Block[]): string {
    return `task main() {\n${generateStatements(blocks, 1)}}\n`;
}
