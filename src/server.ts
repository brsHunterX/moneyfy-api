import fastifyCors from '@fastify/cors';
import fastifyJwt from '@fastify/jwt';
import { fastifySwagger } from '@fastify/swagger';
import ScalarApiReference from '@scalar/fastify-api-reference';
import {
	type FastifyError,
	type FastifyReply,
	type FastifyRequest,
	fastify,
} from 'fastify';
import {
	jsonSchemaTransform,
	serializerCompiler,
	validatorCompiler,
	type ZodTypeProvider,
} from 'fastify-type-provider-zod';

import { env } from '@/env';
import { authRoute } from '@/routes/auth';
import { categoriesRoute } from '@/routes/categories';
import { expensesRoute } from '@/routes/expenses';
import { incomesRoute } from '@/routes/incomes';
import { planningsRoute } from '@/routes/plannings';
import { sourcesRoute } from '@/routes/sources';
import { statusRoute } from '@/routes/status';
import { usersRoute } from '@/routes/users';

const app = fastify({
	logger: true,
}).withTypeProvider<ZodTypeProvider>();

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

// Plugins
app.register(fastifyCors, {
	origin: '*',
	methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
	// credentials: true,
});

app.register(fastifyJwt, {
	secret: env.JWT_SECRET,
	sign: {
		expiresIn: env.JWT_EXPIRES_IN,
	},
});

app.decorate(
	'authenticate',
	async (request: FastifyRequest, reply: FastifyReply) => {
		try {
			await request.jwtVerify();
		} catch {
			return reply.status(401).send({
				errors: [
					{
						status: '401',
						title: 'Unauthorized',
						detail: 'Authentication token is required',
					},
				],
			});
		}
	},
);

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

// Error handler global
app.setErrorHandler((error: FastifyError, request, reply) => {
	app.log.error(
		{
			err: error,
			url: request.url,
			method: request.method,
			statusCode: error.statusCode || 500,
		},
		'Error occurred',
	);

	reply.status(error.statusCode || 500).send({
		errors: [
			{
				status: String(error.statusCode || 500),
				title: error.name || 'Internal Server Error',
				detail: error.message || 'An unexpected error occurred',
			},
		],
	});
});

// Routes
app.register(authRoute, { prefix: '/auth' });
app.register(usersRoute, { prefix: '/users' });
app.register(planningsRoute, { prefix: '/plannings' });
app.register(categoriesRoute, { prefix: '/categories' });
app.register(sourcesRoute, { prefix: '/sources' });
app.register(statusRoute, { prefix: '/status' });
app.register(incomesRoute, { prefix: '/incomes' });
app.register(expensesRoute, { prefix: '/expenses' });

// Server
app.listen({ port: env.PORT, host: '0.0.0.0' }, (err, address) => {
	if (err) {
		console.error('Failed to start server', err);
		process.exit(1);
	} else {
		console.log(`🚀 HTTP server is running on ${address}`);
		console.log(`📚 Docs available at ${address}/docs`);
	}
});
