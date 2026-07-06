import type { AppKnex } from '../db/knex';

export type SqlPlaceholders = string | number | boolean | null;
export type SqlCompareOperators = '=' | '>' | '<' | 'is' | 'is not' | '>=' | '<=';

export enum SQLSort {
	ASC = 'asc',
	DESC = 'desc',
}

export function getDateAsUTCMysqlString(date: Date): string {
	return date.toISOString().slice(0, 19).replace('T', ' ');
}

export function pushConditionAndPlaceholder(
	field: string,
	value: SqlPlaceholders | undefined,
	conditions: string[],
	phs: SqlPlaceholders[],
	compareOperator: SqlCompareOperators = '=',
) {
	if (isNotEmptyString(field)) {
		if (value === null && (compareOperator === 'is' || compareOperator === 'is not')) {
			conditions.push(`${field} ${compareOperator} null`);
		} else if (value || value === 0 || value === '') {
			conditions.push(`${field} ${compareOperator} ?`);
			phs.push(value);
		}
	}
}

export function pushDateStringConditionAndPlaceholder(
	field: string,
	dateString: string | undefined,
	conditions: string[],
	phs: SqlPlaceholders[],
	compareOperator: SqlCompareOperators = '=',
) {
	if (dateString) {
		pushConditionAndPlaceholder(
			field,
			getDateAsUTCMysqlString(new Date(dateString)),
			conditions,
			phs,
			compareOperator,
		);
	}
}

export function pushConditionsAndPlaceholders(
	field: string,
	values: SqlPlaceholders[] | undefined,
	conditions: string[],
	phs: SqlPlaceholders[],
) {
	if (values && values.length > 0 && isNotEmptyString(field)) {
		conditions.push(createInCondition(field, values.length));
		phs.push(...values);
	}
}

export async function countQuery(
	knex: AppKnex,
	table: string,
	conditions: string[],
	phs: SqlPlaceholders[],
): Promise<number> {
	const countSql = ['select count(*) as count', `from ${String(table)}`, ...conditions].join(' ');
	const row = await knex.raw(countSql, phs).then((res) => res[0][0] as { count: number });
	return Number(row.count);
}

function isNotEmptyString(field: string): boolean {
	return !!field && field !== '';
}

export function createInCondition(field: string, length: number): string {
	return field && length ? `${field} in (${Array(length).fill('?').join(',')})` : '';
}

export function pushOrderBySortConditionsAndPlaceholder(
	orderBy: string | undefined,
	sort: SQLSort | undefined,
	conditions: string[],
) {
	if (orderBy) {
		conditions.push(`order by \`${orderBy}\``);
		if (sort && Object.values(SQLSort).includes(sort)) {
			conditions.push(sort);
		}
	}
}

export function rowToObject<T>(row: Record<string, unknown>): T {
	return {
		...row,
		data: row.data ? JSON.parse(row.data as string) : {},
	} as T;
}
