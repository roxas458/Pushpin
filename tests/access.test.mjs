import test from 'node:test';import assert from 'node:assert/strict';import {canReadBoard,canEditBoard} from '../lib/access.mjs';
const b={private:true,userId:'owner',members:[{userId:'editor'}]};
test('private board denies strangers',()=>assert.equal(canReadBoard(b,'other'),false));
test('owner and editor have access',()=>{for(const id of ['owner','editor']){assert.equal(canReadBoard(b,id),true);assert.equal(canEditBoard(b,id),true)}});
test('public board is readable but not editable by visitors',()=>{assert.equal(canReadBoard({...b,private:false},null),true);assert.equal(canEditBoard(b,null),false)});
