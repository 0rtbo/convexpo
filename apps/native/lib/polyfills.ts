import { getRandomValues } from "expo-crypto";

// React Native has no global crypto. Convex uses it for session IDs and falls
// back to Math.random() without it, so load this before creating the client.
if (typeof globalThis.crypto?.getRandomValues !== "function") {
	globalThis.crypto = {
		...globalThis.crypto,
		getRandomValues,
	} as Crypto;
}
