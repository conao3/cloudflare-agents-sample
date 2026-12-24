# readonly

Readonly WebSocket connections on an `Agent`: one `ReadonlyAgent` per name (`/agents/readonly-agent/<name>`) holding a shared note.

- `shouldConnectionBeReadonly(connection, ctx)`: a connection opened with `?mode=view` is readonly from its first message. It still receives state updates.
- A readonly connection cannot change state: the client's `setState()` is answered with `cf_agent_state_error` (`onStateUpdateError` on `useAgent`), and the `@callable()` `editNote`, which calls `this.setState()`, rejects with `Connection is readonly`.
- Callables that do not write state still work: `whoAmI()` reports `isConnectionReadonly(connection)`.
- `setConnectionReadonly(connection, readonly)` changes a live connection: `setMyReadonly` locks or unlocks the caller, and `setReadonlyFor` lets a writable connection promote or demote another one. The agent broadcasts the connection list after every change.

Try it in the [live demo](https://s.conao3.com/tools/cloudflare-agents/samples/readonly/): the page opens an editor and a viewer side by side.
