# Velure Core

**Compute Once. Build Beyond.**

Velure Compute's initial reusable computation engine. This is an early, local reference implementation, not a production network.

## Current functionality

- SHA-256 task identity over a versioned task name and exact input.
- Deterministic text analysis.
- In-memory exact-match reuse.
- Isolated resolver instances and defensive copies of cached output.

## Run

Requires Node.js 20 or later. No external dependencies.

```sh
npm test
```

```js
import { createResolver } from './src/resolver.mjs';
const resolver = createResolver();
console.log(resolver.resolveText('Velure Compute')); // execute
console.log(resolver.resolveText('Velure Compute')); // reuse
```

## Limits

The reference task is fixed to text analysis. The digest identifies the request; it is not a proof of correctness. Persistent storage, runtime isolation, cross-organization reuse, artifact licensing, independent verification, and on-chain settlement remain planned.

## Related project

[Velure Compute](https://github.com/computevelure/ComputeVelure)
