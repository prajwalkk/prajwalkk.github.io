// Tags as they appear in URLs: "Raspberry Pi" and "raspberry-pi" are one tag, at /tags/raspberry-pi/.
export const tagOf = (tag) => String(tag).trim().toLowerCase().replace(/[\s_]+/g, '-');
export const tagsOf = (tags) => [...new Set(tags.map(tagOf).filter(Boolean))];
// Anything else would break the address (c#, ci/cd, what?)
export const goodTag = (tag) => /^[a-z0-9][a-z0-9.+-]*$/.test(tagOf(tag));
