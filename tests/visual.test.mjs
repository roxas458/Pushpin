import test from 'node:test';
import assert from 'node:assert/strict';
import {differenceHash,visualDistance} from '../lib/visual.mjs';
import {mentionHandles} from '../lib/mentions.mjs';
test('visual difference hash is deterministic',()=>{
 const pixels=Uint8Array.from({length:72},(_,i)=>i%9);
 const hash=differenceHash(pixels);assert.equal(hash,'0'.repeat(64));
 assert.equal(visualDistance(hash,hash),0);assert.equal(visualDistance(hash,'1'.repeat(64)),64);
 assert.equal(visualDistance(null,hash),65);
});
test('mentions normalize, deduplicate, and cap recipients',()=>{
 assert.deepEqual(mentionHandles('Hi @Alice_1 @alice_1 @bob and email@hidden.com'),['alice_1','bob']);
 assert.equal(mentionHandles('@one @two @three @four @five @six').length,5);
});
