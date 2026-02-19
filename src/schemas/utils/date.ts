import { z } from 'zod';

/**
 * Schema para campos de data (date) que aceita:
 * - Timestamps ISO (ex: "2025-12-22T14:37:31.324Z") - extrai apenas a data
 * - Datas simples (ex: "2025-12-22")
 *
 * Sempre retorna no formato YYYY-MM-DD para armazenamento no banco
 * Usa z.coerce.date() do Zod que aceita ISO nativamente
 */
export const dateStringSchema = z.coerce.date().transform((date) => {
	return date.toISOString().split('T')[0];
});

/**
 * Schema para campos de data nullable (date) que aceita:
 * - Timestamps ISO (ex: "2025-12-22T14:37:31.324Z") - extrai apenas a data
 * - Datas simples (ex: "2025-12-22")
 * - null
 *
 * Sempre retorna no formato YYYY-MM-DD para armazenamento no banco, ou null
 */
export const nullableDateStringSchema = z
	.union([z.coerce.date(), z.null()])
	.transform((val) => {
		if (val === null) {
			return null;
		}
		return val.toISOString().split('T')[0];
	});

/**
 * Schema para campos de timestamp que aceita ISO e retorna Date
 * Usado para validar timestamps nos payloads
 */
export const timestampSchema = z.coerce.date();

/**
 * Schema para campos de timestamp nullable
 */
export const nullableTimestampSchema = z.union([z.coerce.date(), z.null()]);

/**
 * Transforma um Date object ou string de data para string ISO timestamp
 * Usado para transformar respostas do banco para o formato ISO
 */
export const transformDateToISO = (
	date: Date | string | null | undefined,
): string | null => {
	if (!date) {
		return null;
	}
	if (typeof date === 'string') {
		// Se já é uma string ISO, retorna como está
		if (date.includes('T')) {
			return date;
		}
		// Se é uma data simples (YYYY-MM-DD), converte para ISO no início do dia UTC
		return new Date(`${date}T00:00:00.000Z`).toISOString();
	}
	return date.toISOString();
};

/**
 * Transforma um Date object para string ISO timestamp
 * Usado para transformar timestamps do banco para o formato ISO
 */
export const transformTimestampToISO = (
	date: Date | string | null | undefined,
): string | null => {
	if (!date) {
		return null;
	}
	if (typeof date === 'string') {
		return date;
	}
	return date.toISOString();
};
