import { buildClientSchema, getIntrospectionQuery } from "graphql";
import type { GraphQLSchema, IntrospectionQuery } from "graphql";
import type { GraphiQFetcher } from "../types/fetcher";

export async function fetchSchema(
  fetcher: GraphiQFetcher,
): Promise<GraphQLSchema> {
  const query = getIntrospectionQuery();
  const result = await fetcher({ query });

  if ("data" in result && result.data) {
    return buildClientSchema(result.data as IntrospectionQuery);
  }

  const errors =
    "errors" in result && result.errors
      ? result.errors.map((e) => e.message).join(", ")
      : "Unknown error";
  throw new Error(`Introspection failed: ${errors}`);
}
