import {test} from 'node:test';
import assert from 'node:assert/strict';
import {seed} from '../backend/src/seed.ts';
import {overview} from '../frontend/demo/overview.js';
test('painel usa os dados cadastrados e representa as rotas',()=>{const html=overview(seed());assert.match(html,/Visão geral operacional/);assert.match(html,/CGH/);assert.match(html,/SDU/);assert.match(html,/AJ101/);assert.match(html,/Frota disponível/);assert.match(html,/Sem rastreamento em tempo real/)});
test('painel tolera catálogo vazio e protege texto vindo dos registros',()=>{const state=seed();state.airports[0].name='<script>alert(1)</script>';assert.ok(!overview(state).includes('<script>'));assert.match(overview({aircraft:[],airports:[],pilots:[],flights:[],tickets:[]}),/Nenhum aeroporto/)});
