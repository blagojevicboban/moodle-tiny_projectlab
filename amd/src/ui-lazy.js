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
 * The ProjectLab dialog in TinyMCE: choose a ready diagram or an empty canvas, set a title, let students draw on it,
 * see it, insert or edit.
 *
 * @module     tiny_projectlab/ui-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import ModalSaveCancel from 'core/modal_save_cancel';
import ModalEvents from 'core/modal_events';
import Templates from 'core/templates';
import Notification from 'core/notification';
import {getStrings} from 'core/str';
import {init as renderEmbeds} from 'filter_projectlab/viewer-lazy';
import {PRESETS} from 'filter_projectlab/presets-lazy';
import {component} from './common';
import {buildEmbedHtml} from './embed-lazy';

const KEYS = [
    'dialogtitle', 'insert', 'update', 'placeholder', 'error_invalid', 'keepdiagram',
    'group_uml', 'group_plan', 'group_agile', 'group_costquality', 'group_riskprocure', 'group_govern',
];

const GROUPS = [
    {key: 'group_uml', test: (id) => id.startsWith('uml-')},
    {key: 'group_plan', test: (id) => /^(wbs|schedule)-/.test(id)},
    {
        key: 'group_agile',
        test: (id) => /^(scrum|kanban|story)-|^vendors-models$/.test(id)
            || /^cards-(waterfall|vmodel|models|roles|quality|devops|retro|iso-constraints)$/.test(id),
    },
    {
        key: 'group_costquality',
        test: (id) => /^(evm|pareto|control)-|^cards-(estimating|fishbone|quality-work)$|^form-qualityplan$/.test(id),
    },
    {
        key: 'group_riskprocure',
        test: (id) => /^(risk|montecarlo|makebuy|vendors-library)|^cards-(risk-response|contracts)$|^form-procurement$/.test(id),
    },
    {key: 'group_govern', test: () => true},
];

/**
 * The strings and the template context of the dialog.
 *
 * @param {{preset: string, config: (string|null), title: string, edit: boolean, team: string}} current
 * @returns {Promise<{strings: Object, context: Object}>}
 */
const prepare = async(current) => {
    const names = Object.keys(PRESETS);
    const values = await getStrings(KEYS.map((key) => ({key, component})).concat(
        names.map((name) => ({key: `preset_${name.replace(/-/g, '_')}`, component: 'filter_projectlab'}))));
    const strings = Object.fromEntries(KEYS.map((key, i) => [key, values[i]]));
    const buckets = GROUPS.map((g) => ({label: strings[g.key], items: []}));
    names.forEach((id, i) => {
        const idx = GROUPS.findIndex((g) => g.test(id));
        buckets[idx >= 0 ? idx : buckets.length - 1].items.push({
            id,
            name: values[KEYS.length + i],
            selected: id === current.preset,
        });
    });
    const groups = buckets.filter((b) => b.items.length > 0);
    // An exercise with its own diagram keeps it unless the teacher picks a ready one.
    const keep = current.config !== null ? {id: '', name: strings.keepdiagram, selected: true} : null;
    return {strings, context: {keep, groups, title: current.title, edit: current.edit, team: current.team}};
};

/**
 * Open the dialog.
 *
 * @param {Object} editor TinyMCE editor
 * @param {Element|null} [existingNode] the embed when editing
 * @returns {Promise<void>}
 */
export const openDialog = async(editor, existingNode = null) => {
    const current = {
        preset: existingNode?.getAttribute('data-preset') || '',
        config: existingNode?.getAttribute('data-config') ?? null,
        title: existingNode?.getAttribute('data-title') || '',
        edit: existingNode?.getAttribute('data-mode') === 'edit',
        team: existingNode?.getAttribute('data-team') || '',
    };
    const {strings, context} = await prepare(current);
    const body = await Templates.render('tiny_projectlab/dialog', context);
    const modal = await ModalSaveCancel.create({title: strings.dialogtitle, body, large: true, removeOnClose: true});
    modal.setSaveButtonText(existingNode ? strings.update : strings.insert);
    const root = modal.getBody()[0];
    const field = (name) => root.querySelector(`[data-setting="${name}"]`);
    const build = (placeholder) => {
        const preset = field('preset').value;
        return buildEmbedHtml({preset, config: preset ? null : current.config, title: field('title').value,
            edit: field('edit').checked, team: field('team').value}, placeholder);
    };

    // Show the exercise as students will see it.
    const preview = () => {
        const host = root.querySelector('[data-region="preview"]');
        const embed = build('');
        host.innerHTML = embed.ok ? embed.html : '';
        // The preview only shows the diagram: no editor or team bar inside the dialog.
        const box = host.querySelector('[data-projectlab]');
        box?.removeAttribute('data-mode');
        box?.removeAttribute('data-team');
        renderEmbeds();
    };

    root.addEventListener('change', (e) => {
        // An empty canvas is there to be drawn on, and a process exercise to be tried: its preview shows the solution.
        const tryable = /-blank$|^(cards|scrum|kanban|story|evm|risk|montecarlo|makebuy|vendors|stakeholders|change|form)-/;
        if (e.target === field('preset') && tryable.test(field('preset').value)) {
            field('edit').checked = true;
        }
        if (e.target === field('team') && field('team').value.trim() !== '') {
            field('edit').checked = true;
        }
        if (e.target.matches('[data-setting]')) {
            preview();
        }
    });
    modal.getRoot().on(ModalEvents.shown, preview);
    modal.getRoot().on(ModalEvents.save, (e) => {
        const embed = build(strings.placeholder);
        if (!embed.ok) {
            e.preventDefault();
            const error = root.querySelector('[data-region="error"]');
            error.textContent = strings.error_invalid;
            error.classList.remove('d-none');
            return;
        }
        if (existingNode) {
            editor.dom.setOuterHTML(existingNode, embed.html);
        } else {
            editor.insertContent(`${embed.html}<p></p>`);
        }
        editor.nodeChanged();
    });
    modal.show();
};

/**
 * Open the dialog and report errors.
 *
 * @param {Object} editor
 * @param {Element|null} [existingNode]
 */
export const open = (editor, existingNode = null) => {
    openDialog(editor, existingNode).catch(Notification.exception);
};
