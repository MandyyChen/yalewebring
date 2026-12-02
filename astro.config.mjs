// @ts-check
import { defineConfig } from 'astro/config';

// change this once the ring has its own domain; widget snippets are built from it
export default defineConfig({
	site: 'https://yalewebring.vercel.app',
	trailingSlash: 'ignore',
	// keep spaces at line breaks before inline links
	compressHTML: false,
});
