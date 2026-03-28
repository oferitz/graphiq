import { parse, print } from "graphql";

export function formatQuery(query: string): string {
  try {
    const ast = parse(query);
    return print(ast);
  } catch {
    return query;
  }
}
