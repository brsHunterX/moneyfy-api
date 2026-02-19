import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { createCategoryRoute } from './create';
import { deleteCategoryRoute } from './delete';
import { getCategoryRoute } from './get';
import { listCategoriesRoute } from './list';
import { updateCategoryRoute } from './update';

export const categoriesRoute: FastifyPluginAsyncZod = async (app) => {
	await app.register(listCategoriesRoute);
	await app.register(getCategoryRoute);
	await app.register(createCategoryRoute);
	await app.register(updateCategoryRoute);
	await app.register(deleteCategoryRoute);
};
