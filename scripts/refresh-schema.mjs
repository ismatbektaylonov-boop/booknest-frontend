import { rename, rm, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import {
  buildClientSchema,
  getIntrospectionQuery,
  lexicographicSortSchema,
  printSchema,
} from "graphql";

const value = process.env.NEXT_PUBLIC_GRAPHQL_URL;
const endpoint = URL.parse(value ?? "");
if (
  !endpoint ||
  !/^https?:\/\//i.test(value ?? "") ||
  endpoint.username ||
  endpoint.password ||
  value?.includes("?") ||
  value?.includes("#")
) {
  throw new Error(
    "Set NEXT_PUBLIC_GRAPHQL_URL to a public HTTP(S) GraphQL endpoint.",
  );
}

const snapshot = new URL("../src/graphql/schema.graphql", import.meta.url);
const temporary = new URL(snapshot.href + "." + randomUUID() + ".tmp");

try {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/graphql-response+json, application/json",
    },
    body: JSON.stringify({
      operationName: "IntrospectionQuery",
      query: getIntrospectionQuery({
        specifiedByUrl: true,
        directiveIsRepeatable: true,
        schemaDescription: true,
        inputValueDeprecation: true,
      }),
    }),
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Introspection request failed.");
  const result = await response.json();
  if (result.errors?.length || !result.data?.__schema)
    throw new Error("Introspection did not return a schema.");

  const schema = lexicographicSortSchema(buildClientSchema(result.data));
  await writeFile(temporary, printSchema(schema) + "\n", { flag: "wx" });
  await rename(temporary, snapshot);
  console.log("Refreshed src/graphql/schema.graphql.");
} catch {
  console.error(
    "Schema refresh failed. Verify the backend is running with introspection enabled.",
  );
  process.exitCode = 1;
} finally {
  await rm(temporary, { force: true });
}
