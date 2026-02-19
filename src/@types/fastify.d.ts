import 'fastify';
import type { FastifyReply, FastifyRequest } from 'fastify';

declare module 'fastify' {
	interface FastifyInstance {
		authenticate: (
			request: FastifyRequest,
			reply: FastifyReply,
		) => Promise<void | FastifyReply>;
	}

	interface FastifyRequest {
		user?: {
			sub: string;
			email: string;
			type: string;
		};
	}
}

declare module '@fastify/jwt' {
	interface FastifyJWT {
		user: JwtUser;
	}
}
