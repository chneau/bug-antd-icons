import { serve } from "bun";
import client from "./client.html";

const server = serve({ routes: { "/*": client } });

/*
# Install chrome with this command:
mkdir -p chromium && curl -sSL "http://commondatastorage.googleapis.com/chromium-browser-snapshots/Linux_x64/$(curl -sSL http://commondatastorage.googleapis.com/chromium-browser-snapshots/Linux_x64/LAST_CHANGE)/chrome-linux.zip" -o chromium.zip && unzip -q chromium.zip -d chromium && rm chromium.zip && mv chromium/chrome-linux/* chromium/ && rm -rf chromium/chrome-linux/
*/
const expectedLog =
	"Warning: [@ant-design/icons] icon should be icon definiton, but got [object Object]";
await using view = new Bun.WebView({
	backend: { type: "chrome", path: "./chromium/chrome" },
	console: (type, ...args) => {
		if (type === "error" && args.some((x) => x === expectedLog)) {
			console.log(...args);
			server.stop(true);
			process.exit(1);
		}
	},
});
await view.navigate(server.url.toString());
