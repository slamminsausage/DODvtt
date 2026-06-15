import { describe, it, expect, beforeEach } from "vitest";
import { useTokensStore, type TokensRemote } from "./tokensStore";

const t = (id: string) => ({ id, label: id, x: 500, y: 500 });

describe("tokens store", () => {
  beforeEach(() => useTokensStore.setState({ tokens: {}, remote: null }));

  it("adds, moves, and removes tokens", () => {
    const s = useTokensStore.getState();
    s.add(t("a"));
    expect(Object.keys(useTokensStore.getState().tokens)).toEqual(["a"]);
    s.move("a", 100, 200);
    expect(useTokensStore.getState().tokens.a).toMatchObject({ x: 100, y: 200 });
    s.remove("a");
    expect(useTokensStore.getState().tokens).toEqual({});
  });

  it("write-throughs to the remote when set", () => {
    const calls: string[] = [];
    const remote: TokensRemote = { upsert: (tok) => calls.push(`upsert:${tok.id}`), remove: (id) => calls.push(`remove:${id}`) };
    const s = useTokensStore.getState();
    s.setRemote(remote);
    s.add(t("b"));
    s.move("b", 1, 1);
    s.remove("b");
    expect(calls).toEqual(["upsert:b", "upsert:b", "remove:b"]);
  });

  it("applyRemote* does not echo back to the remote", () => {
    const calls: string[] = [];
    useTokensStore.getState().setRemote({ upsert: () => calls.push("u"), remove: () => calls.push("r") });
    useTokensStore.getState().applyRemoteUpsert(t("c"));
    useTokensStore.getState().applyRemoteRemove("c");
    expect(calls).toEqual([]); // remote untouched by inbound realtime applies
    expect(useTokensStore.getState().tokens).toEqual({});
  });
});
