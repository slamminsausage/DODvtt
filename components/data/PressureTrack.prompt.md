PressureTrack is a segmented meter for the game's escalation systems — Pressure Tracks (4/6/8/10 segments), Grit, or the Bubble advancement system.

```jsx
<PressureTrack label="Water Stability" filled={5} total={8} variant="pressure" />
<PressureTrack label="Bubbles · Gunman" filled={7} total={10} variant="bubble" />
<PressureTrack label="Grit" filled={6} total={10} variant="grit" />
```

`variant` sets the color (pressure rust / heat blood / engine amber / grit green / bubble bone). The `bubble` variant renders circular segments. Add a `caption` for the fill consequence.
