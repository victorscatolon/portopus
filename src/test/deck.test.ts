import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import HostMark from "@/components/HostMark.vue";
import DeckTile from "@/components/deck/DeckTile.vue";

const mocks = { $t: (key: string) => key };

describe("mark of a host", () => {
  const mark = (state: "connected" | "connecting" | "disconnected") => mount(HostMark, { props: { state }, global: { mocks } });
  it("lights the port only while connected", () => {
    expect(mark("connected").find(".port.bg-live").exists()).toBe(true);
    expect(mark("connecting").find(".port.bg-live").exists()).toBe(false);
    expect(mark("connecting").find(".port .spinner").exists()).toBe(true);
    expect(mark("disconnected").find(".port").exists()).toBe(false);
  });
  it.each(["connected", "connecting", "disconnected"] as const)("says %s to a screen reader", (state) => {
    expect(mark(state).text()).toContain(`conn.${state}`);
  });
});

it("marks only the cards of production", () => {
  const tile = (env: "production" | "staging") => mount(DeckTile, { props: { name: "shop", address: "db:5432", env }, global: { mocks } });
  expect(tile("production").find(".prod-strip").exists()).toBe(true);
  expect(tile("staging").find(".prod-strip").exists()).toBe(false);
});
