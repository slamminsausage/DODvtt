Button is the primary action control: hard-edged, uppercase, militant, with an optional signature chamfer notch.

```jsx
<Button variant="primary" size="md" onClick={fire}>Confirm Intent</Button>
<Button variant="secondary">Stand Down</Button>
<Button variant="danger" chamfer>Generate Heat</Button>
<Button variant="engine" size="sm">Query Engine</Button>
```

Variants: `primary` (rust fill — the default action), `secondary` (outlined bone), `ghost` (text-only), `danger` (heat/blood — destructive or escalating), `engine` (amber outline — Consensus Engine / system actions). Sizes: `sm` / `md` / `lg`. Set `chamfer` for the cut top-right corner. Pass `iconLeft` / `iconRight` for icon slots.
