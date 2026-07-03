import { escapeId } from "mysql2";
import { DbClient } from "../db/dbClient";

export type SqlPlaceholders = string | number | boolean | null;
export type SqlCompareOperators = '=' | '>' | '<' | 'is' | 'is not' | '>=' | '<=';
export enum SQLSort {
  ASC = 'asc',
  DESC = 'desc'
}

export function getDateAsUTCMysqlString(date: Date): string {
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

export function pushConditionAndPlaceholder(
  field: string,
  value: SqlPlaceholders | undefined,
  conditions: string[],
  phs: SqlPlaceholders[],
  compareOperator: SqlCompareOperators = '='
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
  compareOperator: SqlCompareOperators = '='
) {
  if (dateString)
    pushConditionAndPlaceholder(field, getDateAsUTCMysqlString(new Date(dateString)), conditions, phs, compareOperator);
}

export function pushConditionsAndPlaceholders(
  field: string,
  values: SqlPlaceholders[] | undefined,
  conditions: string[],
  phs: SqlPlaceholders[]
) {
  // eslint-disable-next-line @typescript-eslint/no-unused-expressions
  values &&
    values.length > 0 &&
    isNotEmptyString(field) &&
    conditions.push(createInCondition(field, values.length)) &&
    phs.push(...values);
}

export async function countQuery(db: DbClient, searchQuery: string[], phs: SqlPlaceholders[]): Promise<number> {
  const countSql = ['select count(*) as count', ...searchQuery];
  const { count } = await db.get(countSql.join(' '), phs);
  return count;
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
  conditions: string[]
) {
  if (orderBy) {
    conditions.push(`order by ${escapeId(orderBy)}`);
    if (sort && Object.values(SQLSort).includes(sort)) {
      conditions.push(sort);
    }
  }
}

export function rowToObject<T>(row: any): T {
  return {
    ...row,
    data: row.data ? JSON.parse(row.data) : {}
  };
}