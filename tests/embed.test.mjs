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
 * Tests of the embed builder.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {buildEmbedHtml, escapeHtmlAttr} from '../amd/src/embed-lazy.js';

test('a ready diagram with a title', () => {
    const r = buildEmbedHtml({preset: 'uml-class-library', title: ' Library '}, 'ProjectLab <exercise>');
    assert.equal(r.html, '<div class="projectlab-embed" data-projectlab="1" data-preset="uml-class-library"' +
        ' data-title="Library"><p>ProjectLab &lt;exercise&gt;</p></div>');
});

test('the attributes cannot be closed by the title or the diagram', () => {
    const r = buildEmbedHtml({config: '{"a":"\'><script>"}', title: '"><script>'}, 'x');
    assert.equal(r.ok, true);
    assert.doesNotMatch(r.html, /<script/);
    assert.equal(escapeHtmlAttr(`<>"'&`), '&lt;&gt;&quot;&#39;&amp;');
});

test('students can draw on the diagram', () => {
    const r = buildEmbedHtml({preset: 'uml-class-blank', edit: true}, 'x');
    assert.equal(r.html, '<div class="projectlab-embed" data-projectlab="1" data-preset="uml-class-blank"' +
        ' data-mode="edit"><p>x</p></div>');
});

test('a bad preset name is refused', () => {
    assert.equal(buildEmbedHtml({preset: '"x'}, '').ok, false);
    assert.equal(buildEmbedHtml({}, '').ok, false);
});

test('a team key adds data-team and implies edit mode', () => {
    const r = buildEmbedHtml({preset: 'uml-class-blank', team: ' project_1 '}, 'x');
    assert.equal(r.ok, true);
    assert.equal(r.html, '<div class="projectlab-embed" data-projectlab="1" data-preset="uml-class-blank"' +
        ' data-mode="edit" data-team="project_1"><p>x</p></div>');
    assert.equal(buildEmbedHtml({preset: 'uml-class-blank', team: 'bad key!'}, 'x').ok, false);
});
