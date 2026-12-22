import assert from 'node:assert/strict';
import test from 'node:test';
import * as Blockly from 'blockly';
import { generateNqc } from '../../resources/js/lib/nqc-blocks.ts';
import {
    blocksFromWorkspace,
    initialWorkspace,
} from '../../resources/js/lib/nqc-workspace.ts';

test('generates NQC from the initial Blockly workspace', () => {
    const workspace = new Blockly.Workspace();
    try {
        Blockly.serialization.workspaces.load(initialWorkspace, workspace);
        assert.equal(
            generateNqc(blocksFromWorkspace(workspace)),
            'task main() {\n    OnFwd(OUT_A);\n    Wait(100);\n    PlayTone(440, 50);\n}\n',
        );
    } finally {
        workspace.dispose();
    }
});

test('follows nested statement connections and ignores disabled blocks', () => {
    const workspace = new Blockly.Workspace();
    try {
        Blockly.serialization.workspaces.load(
            {
                blocks: {
                    blocks: [
                        {
                            type: 'nqc_main',
                            inputs: {
                                BODY: {
                                    block: {
                                        type: 'nqc_repeat',
                                        fields: { COUNT: 3 },
                                        inputs: {
                                            BODY: {
                                                block: {
                                                    type: 'nqc_motor',
                                                    fields: {
                                                        OUTPUT: 'OUT_C',
                                                        ACTION: 'reverse',
                                                    },
                                                    next: {
                                                        block: {
                                                            type: 'nqc_wait',
                                                            fields: {
                                                                DURATION: 500,
                                                            },
                                                        },
                                                    },
                                                },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    ],
                },
            },
            workspace,
        );
        const wait = workspace.getBlocksByType('nqc_wait', false)[0];
        assert.ok(wait);
        wait.setDisabledReason(true, 'test');
        assert.equal(
            generateNqc(blocksFromWorkspace(workspace)),
            'task main() {\n    repeat (3) {\n        OnRev(OUT_C);\n    }\n}\n',
        );
        wait.setDisabledReason(false, 'test');
        assert.match(
            generateNqc(blocksFromWorkspace(workspace)),
            /Wait\(500\)/,
        );
    } finally {
        workspace.dispose();
    }
});

test('requires a single task and rejects disconnected stacks', () => {
    const workspace = new Blockly.Workspace();
    try {
        assert.throws(() => blocksFromWorkspace(workspace), /one task main/);
        Blockly.serialization.workspaces.load(initialWorkspace, workspace);
        const disconnected = workspace.newBlock('nqc_wait');
        assert.throws(() => blocksFromWorkspace(workspace), /one task main/);
        disconnected.dispose();
        assert.equal(blocksFromWorkspace(workspace).length, 3);
    } finally {
        workspace.dispose();
    }
});
