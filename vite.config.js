import { defineConfig } from 'vite';

export default defineConfig({
	server: {
		proxy: {
			'/api': process.env.ROAR_API_URL || 'http://127.0.0.1:5090',
			'/graphql': process.env.ROAR_API_URL || 'http://127.0.0.1:5090'
		}
	}
});
