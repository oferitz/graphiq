import { describe, expect, it } from "vitest";
import { createHistoryStore } from "../../stores/history-store";

describe("history-store", () => {
  it("initializes empty", () => {
    const store = createHistoryStore();
    expect(store.getState().entries).toHaveLength(0);
  });

  it("adds entries", () => {
    const store = createHistoryStore();
    store.getState().addEntry({
      query: "{ hello }",
      variables: "",
      headers: "",
      operationName: null,
    });
    expect(store.getState().entries).toHaveLength(1);
    expect(store.getState().entries[0]!.query).toBe("{ hello }");
    expect(store.getState().entries[0]!.favorite).toBe(false);
  });

  it("prepends new entries", () => {
    const store = createHistoryStore();
    store.getState().addEntry({ query: "{ first }", variables: "", headers: "", operationName: null });
    store.getState().addEntry({ query: "{ second }", variables: "", headers: "", operationName: null });
    expect(store.getState().entries[0]!.query).toBe("{ second }");
  });

  it("removes entries", () => {
    const store = createHistoryStore();
    store.getState().addEntry({ query: "{ hello }", variables: "", headers: "", operationName: null });
    const id = store.getState().entries[0]!.id;
    store.getState().removeEntry(id);
    expect(store.getState().entries).toHaveLength(0);
  });

  it("toggles favorite", () => {
    const store = createHistoryStore();
    store.getState().addEntry({ query: "{ hello }", variables: "", headers: "", operationName: null });
    const id = store.getState().entries[0]!.id;
    store.getState().toggleFavorite(id);
    expect(store.getState().entries[0]!.favorite).toBe(true);
    store.getState().toggleFavorite(id);
    expect(store.getState().entries[0]!.favorite).toBe(false);
  });

  it("clears non-favorite entries", () => {
    const store = createHistoryStore();
    store.getState().addEntry({ query: "{ keep }", variables: "", headers: "", operationName: null });
    store.getState().addEntry({ query: "{ remove }", variables: "", headers: "", operationName: null });
    const keepId = store.getState().entries.find((e) => e.query === "{ keep }")!.id;
    store.getState().toggleFavorite(keepId);
    store.getState().clearHistory();
    expect(store.getState().entries).toHaveLength(1);
    expect(store.getState().entries[0]!.query).toBe("{ keep }");
  });
});
