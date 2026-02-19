import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { createPlanningRoute } from './create';
import { deletePlanningRoute } from './delete';
import { deleteHardPlanningRoute } from './delete-hard';
import { getPlanningRoute } from './get';
import { listPlanningsRoute } from './list';
import { updatePlanningRoute } from './update';

export const planningsRoute: FastifyPluginAsyncZod = async (app) => {
	await app.register(listPlanningsRoute);
	await app.register(getPlanningRoute);
	await app.register(createPlanningRoute);
	await app.register(updatePlanningRoute);
	await app.register(deletePlanningRoute);
	await app.register(deleteHardPlanningRoute);
};
