import { describe, expect, it } from "vitest";
import { createEditorStore } from "../../stores/editor-store";

describe("editor-store", () => {
  it("initializes with empty state", () => {
    const store = createEditorStore();
    const state = store.getState();
    expect(state.query).toBe("");
    expect(state.variables).toBe("");
    expect(state.headers).toBe("");
  });

  it("initializes with default query", () => {
    const store = createEditorStore("{ hello }");
    expect(store.getState().query).toBe("{ hello }");
  });

  it("sets query", () => {
    const store = createEditorStore();
    store.getState().setQuery("{ users { id } }");
    expect(store.getState().query).toBe("{ users { id } }");
  });

  it("sets variables", () => {
    const store = createEditorStore();
    store.getState().setVariables('{"id": 1}');
    expect(store.getState().variables).toBe('{"id": 1}');
  });

  it("sets headers", () => {
    const store = createEditorStore();
    store.getState().setHeaders('{"Authorization": "Bearer xyz"}');
    expect(store.getState().headers).toBe('{"Authorization": "Bearer xyz"}');
  });

  it("prettifies query", () => {
    const store = createEditorStore();
    store.getState().setQuery("{users{id name}}");
    store.getState().prettify();
    expect(store.getState().query).toContain("users");
    expect(store.getState().query).toContain("\n");
  });

  it("preserves invalid query on prettify", () => {
    const store = createEditorStore();
    store.getState().setQuery("not valid graphql {{{");
    store.getState().prettify();
    expect(store.getState().query).toBe("not valid graphql {{{");
  });
});
