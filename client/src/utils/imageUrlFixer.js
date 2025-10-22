// src/utils/imageUrlFixer.js

/**
 * Fix for mixed content warnings - redirects image requests from
 * IP address to HTTPS domain
 */
export function installImageFixers() {
	// URL to replace (your server IP)
	const oldUrl = "http://146.59.147.72:3000";

	// New URL (your HTTPS domain)
	const newUrl = "https://marc-alexis.world";

	// Intercept Element getAttribute/setAttribute for src attributes
	const originalGetAttribute = Element.prototype.getAttribute;
	Element.prototype.getAttribute = function (name) {
		let value = originalGetAttribute.call(this, name);
		if (name === "src" && typeof value === "string" && value.includes(oldUrl)) {
			return value.replace(oldUrl, newUrl);
		}
		return value;
	};

	const originalSetAttribute = Element.prototype.setAttribute;
	Element.prototype.setAttribute = function (name, value) {
		if (name === "src" && typeof value === "string" && value.includes(oldUrl)) {
			return originalSetAttribute.call(this, name, value.replace(oldUrl, newUrl));
		}
		return originalSetAttribute.call(this, name, value);
	};

	// Intercept direct img.src assignments
	const originalSrcDescriptor = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
	Object.defineProperty(HTMLImageElement.prototype, "src", {
		get: function () {
			return originalSrcDescriptor.get.call(this);
		},
		set: function (value) {
			if (typeof value === "string" && value.includes(oldUrl)) {
				return originalSrcDescriptor.set.call(this, value.replace(oldUrl, newUrl));
			}
			return originalSrcDescriptor.set.call(this, value);
		},
	});

	// Also patch fetch
	const originalFetch = window.fetch;
	window.fetch = function (input, init) {
		if (typeof input === "string" && input.includes(oldUrl)) {
			input = input.replace(oldUrl, newUrl);
		}
		return originalFetch(input, init);
	};

	// Patch XHR for older code
	const originalOpen = XMLHttpRequest.prototype.open;
	XMLHttpRequest.prototype.open = function (method, url, ...args) {
		if (typeof url === "string" && url.includes(oldUrl)) {
			url = url.replace(oldUrl, newUrl);
		}
		return originalOpen.call(this, method, url, ...args);
	};

	// Monitor DOM for image elements with problematic URLs
	const observer = new MutationObserver((mutations) => {
		mutations.forEach((mutation) => {
			if (mutation.type === "childList") {
				mutation.addedNodes.forEach((node) => {
					if (node.tagName === "IMG") {
						const src = node.getAttribute("src");
						if (src && src.includes(oldUrl)) {
							node.setAttribute("src", src.replace(oldUrl, newUrl));
						}
					}
				});
			}
		});
	});

	observer.observe(document, { childList: true, subtree: true });

	console.log("✅ Image URL fixer installed - redirecting HTTP image requests to HTTPS");
}
