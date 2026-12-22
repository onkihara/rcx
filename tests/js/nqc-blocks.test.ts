import assert from 'node:assert/strict';
import test from 'node:test';
import { generateNqc, type Block } from '../../resources/js/lib/nqc-blocks.ts';

test('generates ordered NQC statements including nested repeats', () => {
    const blocks: Block[] = [
        { id: '1', type: 'motor', output: 'OUT_B', action: 'reverse' },
        {
            id: '2',
            type: 'repeat',
            count: 3,
            children: [
                { id: '3', type: 'wait', duration: 100 },
                {
                    id: '4',
                    type: 'repeat',
                    count: 2,
                    children: [
                        { id: '5', type: 'tone', frequency: 440, duration: 50 },
                    ],
                },
            ],
        },
        { id: '6', type: 'motor', output: 'OUT_C', action: 'off' },
    ];

    assert.equal(
        generateNqc(blocks),
        'task main() {\n    OnRev(OUT_B);\n    repeat (3) {\n        Wait(100);\n        repeat (2) {\n            PlayTone(440, 50);\n        }\n    }\n    Off(OUT_C);\n}\n',
    );
    assert.match(
        generateNqc([
            { id: '1', type: 'motor', output: 'OUT_A', action: 'forward' },
        ]),
        /OnFwd\(OUT_A\)/,
    );
    assert.equal(generateNqc([]), 'task main() {\n}\n');
});

test('rejects invalid numbers instead of producing invalid source', () => {
    for (const duration of ['', -1, 1.5, 32768]) {
        assert.throws(
            () => generateNqc([{ id: '1', type: 'wait', duration }]),
            /Wait duration/,
        );
    }
    assert.throws(
        () =>
            generateNqc([{ id: '1', type: 'repeat', count: 0, children: [] }]),
        /Repeat count/,
    );
    assert.throws(
        () =>
            generateNqc([{ id: '1', type: 'tone', frequency: 0, duration: 1 }]),
        /Tone frequency/,
    );
    assert.throws(
        () =>
            generateNqc([
                { id: '1', type: 'tone', frequency: 440, duration: 256 },
            ]),
        /Tone duration/,
    );
    assert.match(
        generateNqc([{ id: '1', type: 'tone', frequency: 440, duration: 255 }]),
        /PlayTone\(440, 255\)/,
    );
});
