// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Pure embed HTML builder for tiny_projectlab.
 *
 * @module     tiny_projectlab/embed-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** Longest title in characters. */
export const MAX_TITLE = 200;

/**
 * Escape a string for an HTML attribute value or text node.
 *
 * @param {string} value
 * @returns {string}
 */
export const escapeHtmlAttr = (value) => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/**
 * Build the embed markup from a preset name, or from a diagram the exercise already carries.
 *
 * @param {{preset: string, config: (string|null), title: string, edit: boolean=, team: string=}} settings config wins over preset;
 *      edit: the diagram opens in the editor; team: shared group key (implies edit)
 * @param {string} placeholderText text shown when the filter is off
 * @returns {{ok: boolean, html?: string}}
 */
export const buildEmbedHtml = ({preset = '', config = null, title = '', edit = false, team = ''}, placeholderText) => {
    let source;
    if (config !== null) {
        source = `data-config="${escapeHtmlAttr(config)}"`;
    } else if (/^[a-z0-9-]{1,64}$/.test(preset)) {
        source = `data-preset="${preset}"`;
    } else {
        return {ok: false};
    }
    const teamKey = String(team || '').trim();
    if (teamKey !== '' && !/^[A-Za-z0-9_.-]{1,64}$/.test(teamKey)) {
        return {ok: false};
    }
    const name = title.trim().slice(0, MAX_TITLE);
    const titled = name ? ` data-title="${escapeHtmlAttr(name)}"` : '';
    const mode = (edit || teamKey !== '') ? ' data-mode="edit"' : '';
    const teamed = teamKey !== '' ? ` data-team="${escapeHtmlAttr(teamKey)}"` : '';
    const html = `<div class="projectlab-embed" data-projectlab="1" ${source}${titled}${mode}${teamed}>` +
        `<p>${escapeHtmlAttr(placeholderText)}</p></div>`;
    return {ok: true, html};
};
