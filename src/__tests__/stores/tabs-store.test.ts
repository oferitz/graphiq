import { describe, expect, it } from "vitest";
import { createTabsStore } from "../../stores/tabs-store";

describe("tabs-store", () => {
  it("initializes with one tab", () => {
    const store = createTabsStore();
    const state = store.getState();
    expect(state.tabs).toHaveLength(1);
    expect(state.activeTabId).toBe(state.tabs[0]!.id);
  });

  it("initializes with custom tabs", () => {
    const tabs = [
      { id: "1", name: "Tab 1", query: "{ a }", variables: "", headers: "", response: null },
      { id: "2", name: "Tab 2", query: "{ b }", variables: "", headers: "", response: null },
    ];
    const store = createTabsStore(tabs);
    expect(store.getState().tabs).toHaveLength(2);
    expect(store.getState().activeTabId).toBe("1");
  });

  it("adds a new tab", () => {
    const store = createTabsStore();
    store.getState().addTab();
    expect(store.getState().tabs).toHaveLength(2);
    expect(store.getState().activeTabId).toBe(store.getState().tabs[1]!.id);
  });

  it("removes a tab", () => {
    const store = createTabsStore();
    store.getState().addTab();
    const firstId = store.getState().tabs[0]!.id;
    store.getState().removeTab(firstId);
    expect(store.getState().tabs).toHaveLength(1);
  });

  it("prevents removing the last tab", () => {
    const store = createTabsStore();
    const tabId = store.getState().tabs[0]!.id;
    store.getState().removeTab(tabId);
    expect(store.getState().tabs).toHaveLength(1);
  });

  it("switches active tab on remove", () => {
    const store = createTabsStore();
    store.getState().addTab();
    store.getState().addTab();
    const secondId = store.getState().tabs[1]!.id;
    store.getState().setActiveTab(secondId);
    store.getState().removeTab(secondId);
    expect(store.getState().activeTabId).not.toBe(secondId);
  });

  it("updates tab data", () => {
    const store = createTabsStore();
    const tabId = store.getState().tabs[0]!.id;
    store.getState().updateTab(tabId, { query: "{ updated }" });
    expect(store.getState().tabs[0]!.query).toBe("{ updated }");
  });
});
