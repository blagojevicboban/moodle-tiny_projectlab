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
 * Common constants and icon definition for tiny_projectlab.
 *
 * @module     tiny_projectlab/common
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

export const component = 'tiny_projectlab';
export const pluginName = `${component}/plugin`;
export const buttonName = component;
export const menuItemName = component;
export const icon = `${component}_icon`;

// Two classes joined by a line.
export const iconSvg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" ' +
    'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<rect x="2" y="3" width="9" height="8" rx="1"/><rect x="13" y="13" width="9" height="8" rx="1"/>' +
    '<path d="M6.5 11v6H13"/><path d="M2 6h9M13 16h9"/>' +
    '</svg>';
