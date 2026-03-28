import { describe, expect, it, vi } from "vitest";
import { createDefaultFetcher } from "../../lib/fetcher";

describe("createDefaultFetcher", () => {
  it("sends a POST request with query", async () => {
    const mockResponse = { data: { hello: "world" } };
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    });
    vi.stubGlobal("fetch", fetchMock);

    const fetcher = createDefaultFetcher("http://localhost/graphql");
    const result = await fetcher({ query: "{ hello }" });

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost/graphql",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ "Content-Type": "application/json" }),
      }),
    );
    expect(result).toEqual(mockResponse);

    vi.unstubAllGlobals();
  });

  it("merges default and request headers", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ data: {} }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const fetcher = createDefaultFetcher("http://localhost/graphql", {
      Authorization: "Bearer default",
    });
    await fetcher({
      query: "{ hello }",
      headers: { "X-Custom": "value" },
    });

    const callHeaders = fetchMock.mock.calls[0]?.[1]?.headers as Record<string, string>;
    expect(callHeaders.Authorization).toBe("Bearer default");
    expect(callHeaders["X-Custom"]).toBe("value");

    vi.unstubAllGlobals();
  });

  it("throws on non-ok response", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
    });
    vi.stubGlobal("fetch", fetchMock);

    const fetcher = createDefaultFetcher("http://localhost/graphql");
    await expect(fetcher({ query: "{ fail }" })).rejects.toThrow("HTTP 500");

    vi.unstubAllGlobals();
  });
});
