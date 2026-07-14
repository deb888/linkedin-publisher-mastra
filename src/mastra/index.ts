import { Mastra } from '@mastra/core';
import { publisherWorkflow } from './workflows/publisher-workflow.js';

export const mastra: Mastra = new Mastra({
  workflows: { publisherWorkflow },
});
