# Velure Core

**Compute Once. Build Beyond.**

Version 0.2.0 — local reference engine for reusable computation.

## Capabilities

- Versioned SHA-256 request identity over exact input.
- Deterministic Unicode-aware text analysis.
- Bounded in-memory least-recently-used cache with execution, reuse and eviction counters.
- Versioned artifacts with a digest covering their identity and output.
- Defensive copies and isolated resolver instances.

## Run

Node.js 20+; no external dependencies.

```sh
npm test
```

```js
import { createResolver, verifyArtifact } from './src/resolver.mjs';
const resolver = createResolver({ maxEntries: 100 });
const first = resolver.resolveText('Velure Compute'); // execute
const next = resolver.resolveText('Velure Compute'); // reuse
console.log(verifyArtifact(next), resolver.stats);
```

## Trust boundaries

The artifact digest checks internal consistency, not independent correctness, authorship or authenticity. An attacker can recompute an unkeyed digest. The engine is local; the cache is not persistent, and no network, on-chain settlement, runtime isolation or production verification is implemented. Input identity is exact, not semantic.

## Development

[Website](https://velurecompute.tech) · [Studio source](https://github.com/computevelure/ComputeVelure)
