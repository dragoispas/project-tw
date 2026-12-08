# CsvSlot chrome

## Symptom

A `client:*` island inside a slot renders as static HTML. Forms submit natively, React never hydrates, and nothing throws.

## Rule

Every host that calls `Astro.slots.render()` (including through `readCsvSlots`) must render `chrome`:

```astro
---
const { regions, remainder, chrome, has } = await readCsvSlots(Astro.slots);
---

<CsvSlotChrome html={chrome} />
```

`Astro.slots.render()` stringifies island bootstrap (`script`, `style`, `link`) before the `<csv-slot>` markup. `splitCsvSlots` partitions those tags into `chrome`. Dropping `chrome` drops the bootstrap.

When a host wraps another CsvSlot host, pass `names` so nested markers stay in `remainder`:

```astro
---
const { regions, remainder, chrome, has } = await readCsvSlots(Astro.slots, 'default', {
  names: ['background'],
});
---
```

`<csv-slot>` is `display: block`, so `class` (including `reveal`) applies. Use `display="contents"` only when the region must leave the box tree (Chip prefix and suffix). `class` on a `contents` region does nothing; put it on an inner element.

## Where

[package/lib/csv-slot/README.md](../../../package/lib/csv-slot/README.md). `Button.astro` is a working host.
