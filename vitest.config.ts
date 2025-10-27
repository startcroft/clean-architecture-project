import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'node:path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

export default defineConfig({
	test: {
		// incluir la carpeta `tests` donde están los spec creados
		include: ['tests/**/*.spec.ts', 'src/**/*.spec.ts'],
		environment: 'node',
		globals: true
	},

	resolve: {
		alias: {
			'@domain': resolve(__dirname, './src/domain'),
			'@application': resolve(__dirname, './src/application'),
			'@infraestructure': resolve(__dirname, './src/infraestructure'),
			'@composition': resolve(__dirname, './src/composition'),
			'@shared': resolve(__dirname, './src/shared')
		}
	}
})