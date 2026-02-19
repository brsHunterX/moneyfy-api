import { fastifySwagger } from '@fastify/swagger';
import ScalarApiReference from '@scalar/fastify-api-reference';
import type { FastifyPluginAsync } from 'fastify';
import { jsonSchemaTransform } from 'fastify-type-provider-zod';

const swagger: FastifyPluginAsync = async (app) => {
	app.register(fastifySwagger, {
		openapi: {
			info: {
				title: 'Moneyfy API',
				description: 'API for the Moneyfy',
				version: '1.0.0',
			},
			components: {
				securitySchemes: {
					bearerAuth: {
						type: 'http',
						scheme: 'bearer',
						bearerFormat: 'JWT',
					},
				},
			},
		},
		transform: jsonSchemaTransform,
	});

	app.register(ScalarApiReference, {
		routePrefix: '/docs',
	});
};

export { swagger };
