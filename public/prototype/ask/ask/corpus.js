/**
 * Everything the Ask engine can search: the compiled markdown in content/,
 * plus a contact passage generated from lib/profile.ts.
 */
import { contentPassages } from "./corpus.generated.js";
import { EMAIL, GITHUB, LINKEDIN } from "../profile.js";
let cache = null;
export function corpus() {
    cache ??= [
        ...contentPassages,
        {
            id: 'contact', docId: 'contact', type: 'contact', title: 'Contact', section: null, url: '/#contact',
            tags: ['contact', 'email', 'reach', 'linkedin', 'github', 'message', 'hire'],
            text: `Email me at ${EMAIL}. I'm on LinkedIn at ${LINKEDIN.replace('https://', '')} and GitHub at ${GITHUB.replace('https://', '')}.`,
        },
    ];
    return cache;
}
