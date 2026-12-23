import { evaluate as _evaluate } from "@antv/expr";
import * as KDL from "@bgotink/kdl";

export type KDLPrimitiveRecord = Record<PropertyKey, KDL.Primitive>;
export type KDLPrimitiveMap = Map<PropertyKey, KDL.Primitive>;

export type StaticData = KDL.Primitive | KDLPrimitiveRecord | Iterable<KDL.Primitive | KDLPrimitiveRecord>;
export type Data = StaticData | (() => StaticData);
export type Environment = Record<string, Data>;

export function evaluate(expr: string, env: Environment): Data;
export function evaluate(expr: string, env: Environment, stringify: true): string;
export function evaluate(expr: string, env: Environment, stringify = false) {
	const result = _evaluate(expr, env);
	return stringify ? String(result) : result as Data;
}

export function template(str: string, env: Environment) {
	const matches = Array.from(str.matchAll(/\${(.*?)}/g), (m) => ({
		template: m[0],
		expression: m[1],
	}));

	for (const match of matches) str = str.replace(match.template, evaluate(match.expression, env, true));
	return str;
}

export function templateProperties(props: KDLPrimitiveMap, env: Environment): KDLPrimitiveRecord;
export function templateProperties(
	props: KDLPrimitiveMap,
	env: Environment,
	stringify: true,
): Record<string, string>;
export function templateProperties(props: KDLPrimitiveMap, env: Environment, stringify = false) {
	return Object.fromEntries(
		props.entries().map(([k, v]) => [
			k,
			typeof v === "string" ? template(v, env) : stringify ? String(v) : v,
		]),
	);
}
