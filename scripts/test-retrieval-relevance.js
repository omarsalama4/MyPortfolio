import assert from 'node:assert/strict';
import { retrieveKnowledge } from '../lib/knowledge.js';

const unrelated = { id: 'github:unrelated', source: 'github', type: 'project', title: 'News Summarizer', content: 'Your name appears in this README. Hello, you can use this chatbot.' };
for (const question of ['hi what is your name', 'hello who are you', 'what can you do']) {
  assert.deepEqual(retrieveKnowledge(question, { chunks: [unrelated] }), [], question);
}
assert.equal(retrieveKnowledge('News Summarizer', { chunks: [unrelated] })[0]?.id, unrelated.id);
const generic = { ...unrelated, content: 'A pipeline supports automated tests.' };
assert.deepEqual(retrieveKnowledge('quantum financial pipeline orchestration benchmarks', { chunks: [generic] }), []);
const relevant = { ...generic, content: 'Document pipelines use embeddings and similarity retrieval.' };
assert.equal(retrieveKnowledge('Explain the document embeddings architecture for company knowledge', { chunks: [relevant] })[0]?.id, relevant.id);
console.log('PASS conversational noise and incidental keyword matches are rejected; named project retrieval remains available');
