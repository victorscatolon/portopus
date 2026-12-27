import { createPinia, setActivePinia } from "pinia";
import { beforeEach, expect, it, vi } from "vitest";
import type { VaultStatus } from "@/ipc/bindings/VaultStatus";
import { useVault } from "@/stores/vault";

const core = vi.hoisted(() => ({ status: {} as VaultStatus, works: true, asked: 0 }));
vi.mock("@/ipc/commands", async (original) => ({
  ...(await original<object>()),
  vaultStatus: () => Promise.resolve({ ...core.status }),
  vaultLock: () => Promise.resolve(void (core.status.state = "locked")),
  vaultUnlockKeychain: () => {
    core.asked++;
    if (!core.works) return Promise.reject(new Error("no keychain"));
    core.status.state = "unlocked";
    return Promise.resolve();
  },
}));
beforeEach(() => {
  setActivePinia(createPinia());
  sessionStorage.clear();
  Object.assign(core, { works: true, asked: 0, status: { state: "locked", keychainAvailable: true, keychainEnabled: true, autoUnlock: true } });
});

it("opens by itself only when asked to", async () => {
  await useVault().open();
  expect(useVault().ready).toBe(true);
  core.status = { ...core.status, state: "locked", autoUnlock: false };
  await useVault().open();
  expect([useVault().ready, core.asked]).toEqual([false, 1]);
});
it("asks for the password when the keychain fails", async () => {
  core.works = false;
  await useVault().open();
  expect(useVault().status?.state).toBe("locked");
  expect(useVault().loadError).toBeNull();
});
it("stays locked after locking by hand, even if the window reloads", async () => {
  const vault = useVault();
  await vault.open();
  await vault.lock();
  setActivePinia(createPinia());
  await useVault().open();
  expect([useVault().ready, core.asked]).toEqual([false, 1]);
  await useVault().unlockKeychain();
  expect(sessionStorage.length).toBe(0);
});
