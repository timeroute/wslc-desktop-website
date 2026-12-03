import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

const changelog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/changelog' }),
});

export const collections = { changelog };
