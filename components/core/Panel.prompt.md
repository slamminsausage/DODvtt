Panel is the core surface — a field-document plate with an optional stamped header, mono doc-code label, registration ticks, and the signature chamfer.

```jsx
<Panel title="Gear Manifest" label="DOC-7K" tone="dark" ticks accent>
  …content…
</Panel>

<Panel tone="paper" title="Field Notice">
  Document-style content on bone stock.
</Panel>
```

Tones: `dark` (default raised surface), `sunken` (recessed), `void` (deepest), `paper` (bone document stock with dark text). `accent` adds a rust top border; `ticks` adds corner registration marks; `chamfer` cuts the corners. Grain is on by default — pass `grain={false}` to disable.
