import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [tailwindcss(), svelte()],
	resolve: {
		alias: {
			$shared: fileURLToPath(new URL('./src/shared', import.meta.url))
		}
	},
	server: {
		port: 5174,
		proxy: {
			'/api': {
				target: 'http://localhost:3000',
				// Keep the original Host header so the API's same-origin check
				// behaves exactly as it does in production.
				changeOrigin: false
			}
		}
	},
	build: {
		outDir: 'dist/admin',
		emptyOutDir: true
	}
});
