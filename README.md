# Reproduction: @ant-design/icons Bug with Bun Bundler

This repository provides a minimal reproduction and explanation of a bug when
using `@ant-design/icons` with Bun's bundler / dev server.

## Summary

When bundling `@ant-design/icons` in Bun (e.g. via Bun's HTML imports or
`bun build`), icons fail to render and log the following console warning:

```text
Warning: [@ant-design/icons] icon should be icon definiton, but got [object Object]
```

## Root Cause Analysis

1. **Hardcoded CommonJS imports in `@ant-design/icons` ESM distribution**: In
   `@ant-design/icons/es/icons/*.js` (e.g. `es/icons/SmileOutlined.js`), icon
   components import SVG definitions directly from CommonJS paths (`lib/asn/*`)
   in `@ant-design/icons-svg`:
   ```javascript
   import SmileOutlinedSvg from "@ant-design/icons-svg/lib/asn/SmileOutlined";
   ```

2. **CommonJS Export Format**: `@ant-design/icons-svg/lib/asn/SmileOutlined.js`
   exports its icon definition as CommonJS:
   ```javascript
   Object.defineProperty(exports, "__esModule", { value: true });
   exports.default = SmileOutlined;
   ```

3. **Bun's ESM/CJS Interop Wrapping**: When Bun bundles an ES module that
   imports a CommonJS module, it synthesizes an ESM wrapper (`__toESM(..., 1)`).
   Consequently, `import SmileOutlinedSvg` resolves to:
   ```javascript
   {
     __esModule: true,
     default: { icon: { ... }, name: "smile", theme: "outlined" }
   }
   ```
   instead of the plain icon definition
   `{ icon: ..., name: "smile", theme: "outlined" }`.

4. **Validation Failure in `IconBase`**: `@ant-design/icons` validates the icon
   with `isIconDefinition(target)`:
   ```javascript
   function isIconDefinition(target) {
   	return (
   		typeof target === "object" &&
   		typeof target.name === "string" &&
   		typeof target.theme === "string" &&
   		(typeof target.icon === "object" || typeof target.icon === "function")
   	);
   }
   ```
   Because `target.name` is `undefined` on the wrapper object, the validation
   check fails, `@ant-design/icons` emits the warning, and `IconBase` returns
   `null` (rendering nothing).

---

## Reproduction Steps

### 1. Install Dependencies

```bash
bun install
```

### 2. Download Chromium (for headless WebView test)

```bash
mkdir -p chromium && curl -sSL "http://commondatastorage.googleapis.com/chromium-browser-snapshots/Linux_x64/$(curl -sSL http://commondatastorage.googleapis.com/chromium-browser-snapshots/Linux_x64/LAST_CHANGE)/chrome-linux.zip" -o chromium.zip && unzip -q chromium.zip -d chromium && rm chromium.zip && mv chromium/chrome-linux/* chromium/ && rm -rf chromium/chrome-linux/
```

### 3. Run Test

```bash
bun server.ts
```

The script starts the server and navigates via `Bun.WebView`. You will see:

```text
Bundled page in 343ms: client.html
Warning: [@ant-design/icons] icon should be icon definiton, but got [object Object]
```

The test exits with code `1` upon detecting the warning.

---

## Workaround / Fix for Consumers

In `tsconfig.json`, add a `paths` alias mapping the CommonJS path to the ESM
path (`es/asn/*`):

```json
{
	"compilerOptions": {
		"paths": {
			"@ant-design/icons-svg/lib/*": [
				"./node_modules/@ant-design/icons-svg/es/*"
			]
		}
	}
}
```

Once uncommented in `tsconfig.json`, run `bun server.ts` again. The icons render
successfully with no warnings.

---

## Recommended Upstream Fix for `@ant-design/icons`

In `@ant-design/icons`'s build script / generator (`scripts/generate.ts`), the
ESM build (`es/**`) should import from `@ant-design/icons-svg/es/asn/*` (the ESM
build) instead of `@ant-design/icons-svg/lib/asn/*` (the CommonJS build):

```diff
- import SmileOutlinedSvg from '@ant-design/icons-svg/lib/asn/SmileOutlined';
+ import SmileOutlinedSvg from '@ant-design/icons-svg/es/asn/SmileOutlined';
```
