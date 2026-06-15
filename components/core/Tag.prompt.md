Tag is a compact mono chip for status, role, gear condition, or Heat — uppercase with a signature corner notch.

```jsx
<Tag variant="danger" dot>Hot</Tag>
<Tag variant="ok">Functional</Tag>
<Tag variant="warn">Worn</Tag>
<Tag role="Mechanic">Mechanic</Tag>
<Tag variant="engine" size="sm">Monitored</Tag>
```

Variants map to brand semantics: `ok` (functional/stable), `warn` (worn/warm), `danger` (damaged/hot), `dead` (broken/out), `rust`/`engine`/`solid`/`neutral`. Pass `role` to auto-color by Gunslinger role. `dot` adds a status dot; `notch={false}` squares the corner.
