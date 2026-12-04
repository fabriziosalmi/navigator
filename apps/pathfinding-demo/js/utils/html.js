/**
 * HTML helpers for building markup from strings.
 * Anything that is not a constant goes through escapeHtml before it reaches innerHTML,
 * and URLs go through safeUrl first.
 */

const HTML_ESCAPES = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
};

/**
 * Escape a value for use in HTML text or in a quoted attribute.
 * @param {*} value
 * @returns {string}
 */
export function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

/**
 * Return the URL if it is http(s) or relative, otherwise an empty string.
 * Blocks javascript:, data:, vbscript: and any other scheme.
 * @param {*} url
 * @returns {string}
 */
export function safeUrl(url) {
    const value = String(url ?? '').trim();
    if (!value) {
        return '';
    }
    try {
        const parsed = new URL(value, 'http://relative.invalid/');
        return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? value : '';
    } catch {
        return '';
    }
}
