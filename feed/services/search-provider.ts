"use strict";

import "adaptive-extender/node";
import { URI } from "adaptive-extender/node";
import { SearchResponse } from "../models/search-response.js";

//#region Search provider
export class SearchProvider {
	#apiKey: string;
	#idSearch: string;

	constructor(apiKey: string, idSearch: string) {
		this.#apiKey = apiKey;
		this.#idSearch = idSearch;
	}

	async search(query: string): Promise<string> {
		const uri = new URI(`https://www.googleapis.com/customsearch/v1?key=${this.#apiKey}&cx=${this.#idSearch}&q=${encodeURIComponent(query)}`);
		const response = await fetch(uri.href);
		const object = await response.ensure().json();
		const { items } = SearchResponse.import(object, "search_response");
		const snippets = items.map(item => `Title: ${item.title}\nSnippet: ${item.snippet}`);
		return snippets.join("\n---\n");
	}
}
//#endregion
