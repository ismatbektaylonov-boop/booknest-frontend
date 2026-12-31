import { classifyGraphQLError } from "./classify";

export async function readPublicQuery<T>(response: Promise<T | undefined>) {
  try {
    const data = await response;
    if (data === undefined) throw new Error("Missing GraphQL query data");
    return { ok: true as const, data };
  } catch (error) {
    const { messageKey } = classifyGraphQLError(error);
    return { ok: false as const, error: messageKey };
  }
}
