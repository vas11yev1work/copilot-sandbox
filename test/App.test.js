import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import App from '../src/App.vue';
import { saveItems } from '../src/storage.js';

beforeEach(() => localStorage.clear());
afterEach(() => vi.useRealTimers());

test('adds a task from the form', async () => {
  const wrapper = mount(App);
  await wrapper.find('input[aria-label="New task"]').setValue('Buy milk');
  await wrapper.find('form').trigger('submit');
  expect(wrapper.findAll('li').map(li => li.text())).toEqual([expect.stringContaining('Buy milk')]);
});

test('clicking a task title toggles the task', async () => {
  saveItems([{ id: 1, title: 'old', done: false }]);
  const wrapper = mount(App, { attachTo: document.body });
  await wrapper.get('li label span').trigger('click');
  expect(wrapper.get('input[type="checkbox"]').element.checked).toBe(true);
  wrapper.unmount();
});

test('double-clicking a task title opens a focused editor without toggling the task', async () => {
  saveItems([{ id: 1, title: 'old', done: false }]);
  const wrapper = mount(App, { attachTo: document.body });
  const title = wrapper.get('li label span');
  await title.trigger('click');
  await title.trigger('click');
  await title.trigger('dblclick');

  const input = wrapper.get('input[aria-label="Edit task title"]');
  expect(input.element.value).toBe('old');
  expect(document.activeElement).toBe(input.element);
  expect(wrapper.get('input[type="checkbox"]').element.checked).toBe(false);
  wrapper.unmount();
});

test('the edit button opens the editor and returns focus after saving', async () => {
  saveItems([{ id: 1, title: 'old', done: false }]);
  const wrapper = mount(App, { attachTo: document.body });
  await wrapper.get('button[aria-label="Edit old"]').trigger('click');
  const input = wrapper.get('input[aria-label="Edit task title"]');
  expect(document.activeElement).toBe(input.element);
  await input.setValue('new');
  await input.trigger('keydown.enter');
  await wrapper.vm.$nextTick();

  expect(wrapper.get('li label span').text()).toBe('new');
  expect(document.activeElement).toBe(wrapper.get('button[aria-label="Edit new"]').element);
  expect(JSON.parse(localStorage.getItem('copilot-sandbox.todos'))[0].title).toBe('new');
  wrapper.unmount();
});

test('Escape returns focus to the edit button without saving', async () => {
  saveItems([{ id: 1, title: 'old', done: false }]);
  const wrapper = mount(App, { attachTo: document.body });
  await wrapper.get('button[aria-label="Edit old"]').trigger('click');
  const input = wrapper.get('input[aria-label="Edit task title"]');
  await input.setValue('new');
  await input.trigger('keydown.esc');
  await wrapper.vm.$nextTick();

  expect(document.activeElement).toBe(wrapper.get('button[aria-label="Edit old"]').element);
  expect(wrapper.get('li label span').text()).toBe('old');
  wrapper.unmount();
});

test('the checkbox keeps its accessible name while editing', async () => {
  saveItems([{ id: 1, title: 'old', done: false }]);
  const wrapper = mount(App);
  await wrapper.get('button[aria-label="Edit old"]').trigger('click');
  expect(wrapper.get('input[type="checkbox"]').attributes('aria-label')).toBe('old');
});

test('filters expose the selected state', async () => {
  const wrapper = mount(App);
  const buttons = wrapper.findAll('nav[aria-label="Filter tasks"] button');
  expect(buttons.map(button => button.attributes('aria-pressed'))).toEqual(['true', 'false', 'false']);
  await buttons[1].trigger('click');
  expect(buttons.map(button => button.attributes('aria-pressed'))).toEqual(['false', 'true', 'false']);
});

test('explains how to start when the list is empty', () => {
  const wrapper = mount(App);
  expect(wrapper.get('.empty').text()).toBe('No tasks yet. Add one above.');
});

test('explains when a filter has no matching tasks', async () => {
  saveItems([{ id: 1, title: 'open', done: false }]);
  const wrapper = mount(App);
  await wrapper.findAll('nav button').find(button => button.text() === 'done').trigger('click');
  expect(wrapper.get('.empty').text()).toBe('No completed tasks.');
});

test('explains when there are no open tasks', async () => {
  saveItems([{ id: 1, title: 'done', done: true }]);
  const wrapper = mount(App);
  await wrapper.findAll('nav button').find(button => button.text() === 'open').trigger('click');
  expect(wrapper.get('.empty').text()).toBe('No open tasks.');
});

test('losing focus saves the edited title and persists it', async () => {
  saveItems([{ id: 1, title: 'old', done: false }]);
  const wrapper = mount(App, { attachTo: document.body });
  await wrapper.get('li label span').trigger('dblclick');
  const input = wrapper.get('input[aria-label="Edit task title"]');
  await input.setValue('  new title  ');
  wrapper.get('input[aria-label="New task"]').element.focus();
  await wrapper.vm.$nextTick();

  expect(wrapper.get('li label span').text()).toBe('new title');
  expect(wrapper.find('input[aria-label="Edit task title"]').exists()).toBe(false);
  expect(JSON.parse(localStorage.getItem('copilot-sandbox.todos'))[0].title).toBe('new title');
  wrapper.unmount();
});

test('losing focus with a blank title keeps the old title', async () => {
  saveItems([{ id: 1, title: 'old', done: false }]);
  const wrapper = mount(App);
  await wrapper.get('li label span').trigger('dblclick');
  const input = wrapper.get('input[aria-label="Edit task title"]');
  await input.setValue('   ');
  await input.trigger('blur');

  expect(wrapper.get('li label span').text()).toBe('old');
  expect(JSON.parse(localStorage.getItem('copilot-sandbox.todos'))[0].title).toBe('old');
});

test('Enter saves the edited title and persists it', async () => {
  saveItems([{ id: 1, title: 'old', done: false }]);
  const wrapper = mount(App);
  await wrapper.get('li label span').trigger('dblclick');
  const input = wrapper.get('input[aria-label="Edit task title"]');
  await input.setValue('  new title  ');
  await input.trigger('keydown.enter');

  expect(wrapper.get('li label span').text()).toBe('new title');
  expect(wrapper.find('input[aria-label="Edit task title"]').exists()).toBe(false);
  expect(JSON.parse(localStorage.getItem('copilot-sandbox.todos'))[0].title).toBe('new title');
});

test('Escape cancels editing without changing the title', async () => {
  saveItems([{ id: 1, title: 'old', done: false }]);
  const wrapper = mount(App);
  await wrapper.get('li label span').trigger('dblclick');
  const input = wrapper.get('input[aria-label="Edit task title"]');
  await input.setValue('new title');
  await input.trigger('keydown.esc');

  expect(wrapper.get('li label span').text()).toBe('old');
  expect(JSON.parse(localStorage.getItem('copilot-sandbox.todos'))[0].title).toBe('old');
});

test('Enter with a blank title keeps the old title', async () => {
  saveItems([{ id: 1, title: 'old', done: false }]);
  const wrapper = mount(App);
  await wrapper.get('li label span').trigger('dblclick');
  const input = wrapper.get('input[aria-label="Edit task title"]');
  await input.setValue('   ');
  await input.trigger('keydown.enter');

  expect(wrapper.get('li label span').text()).toBe('old');
  expect(JSON.parse(localStorage.getItem('copilot-sandbox.todos'))[0].title).toBe('old');
});

test('updates the remaining count when a task is ticked', async () => {
  saveItems([
    { id: 1, title: 'one', done: false },
    { id: 2, title: 'two', done: false },
    { id: 3, title: 'three', done: false },
  ]);
  const wrapper = mount(App);
  await wrapper.findAll('input[type="checkbox"]')[0].setValue(true);
  expect(wrapper.get('[data-test="remaining"]').text()).toBe('2 items left');
});

test('updates the remaining count when a task is unticked', async () => {
  saveItems([
    { id: 1, title: 'one', done: true },
    { id: 2, title: 'two', done: true },
    { id: 3, title: 'three', done: false },
  ]);
  const wrapper = mount(App);
  await wrapper.findAll('input[type="checkbox"]')[0].setValue(false);
  expect(wrapper.get('[data-test="remaining"]').text()).toBe('2 items left');
});

test('hides the clear-completed button when there are no completed tasks', () => {
  saveItems([{ id: 1, title: 'open task', done: false }]);
  const wrapper = mount(App);

  expect(wrapper.find('[data-test="clear-completed"]').exists()).toBe(false);
});

test('clears completed tasks across filters and preserves open tasks', async () => {
  saveItems([
    { id: 1, title: 'open task', done: false },
    { id: 2, title: 'completed one', done: true },
    { id: 3, title: 'completed two', done: true },
  ]);
  const wrapper = mount(App);
  const filterButtons = wrapper.findAll('footer nav button');
  await filterButtons.find(button => button.text() === 'open').trigger('click');
  await wrapper.get('[data-test="clear-completed"]').trigger('click');

  expect(wrapper.findAll('li').map(li => li.text())).toEqual([expect.stringContaining('open task')]);
  await filterButtons.find(button => button.text() === 'done').trigger('click');
  expect(wrapper.findAll('li')).toHaveLength(0);
});

test.each([
  ['one', '1 item left'],
  ['three', '2 items left'],
])('updates the remaining count when removing %s', async (title, expected) => {
  saveItems([
    { id: 1, title: 'one', done: false },
    { id: 2, title: 'two', done: false },
    { id: 3, title: 'three', done: true },
    { id: 4, title: 'four', done: true },
  ]);
  const wrapper = mount(App);
  await wrapper.get(`button[aria-label="Remove ${title}"]`).trigger('click');
  expect(wrapper.get('[data-test="remaining"]').text()).toBe(expected);
});

test('uses the singular label when one task is left', () => {
  saveItems([{ id: 1, title: 'one', done: false }]);
  const wrapper = mount(App);
  expect(wrapper.get('[data-test="remaining"]').text()).toBe('1 item left');
});

test('adds, displays and persists a due date and resets the form', async () => {
  const wrapper = mount(App);
  await wrapper.get('input[aria-label="New task"]').setValue('Buy milk');
  await wrapper.get('input[type="date"]').setValue('2026-12-20');
  await wrapper.get('form').trigger('submit');

  expect(wrapper.get('li').text()).toContain('due 20 Dec');
  expect(wrapper.get('input[type="date"]').element.value).toBe('');
  expect(JSON.parse(localStorage.getItem('copilot-sandbox.todos'))[0].dueDate).toBe('2026-12-20');
});

test('shows overdue text only for open tasks before today', async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 20, 12));
  saveItems([
    { id: 1, title: 'past', done: false, dueDate: '2026-12-19' },
    { id: 2, title: 'today', done: false, dueDate: '2026-12-20' },
    { id: 3, title: 'completed', done: true, dueDate: '2026-12-18' },
  ]);
  const wrapper = mount(App);
  const past = wrapper.findAll('li').find(li => li.text().includes('past'));
  expect(past.classes()).toContain('overdue');
  expect(past.text()).toContain('overdue');
  expect(wrapper.findAll('li.overdue')).toHaveLength(1);
  await past.get('input[type="checkbox"]').setValue(true);
  expect(wrapper.findAll('li.overdue')).toHaveLength(0);
});

test('renders legacy and malformed stored dates without errors', () => {
  saveItems([
    { id: 1, title: 'legacy', done: false },
    { id: 2, title: 'bad date', done: false, dueDate: '2026-02-30' },
  ]);
  const wrapper = mount(App);
  expect(wrapper.findAll('li').map(li => li.text())).toEqual([
    expect.stringContaining('legacy'), expect.stringContaining('bad date'),
  ]);
  expect(wrapper.find('time').exists()).toBe(false);
});

test('sorts dates in each filter', async () => {
  saveItems([
    { id: 1, title: 'open late', done: false, dueDate: '2026-12-20' },
    { id: 2, title: 'done late', done: true, dueDate: '2026-12-21' },
    { id: 3, title: 'open early', done: false, dueDate: '2026-01-01' },
    { id: 4, title: 'done early', done: true, dueDate: '2026-01-02' },
  ]);
  const wrapper = mount(App);
  const titles = () => wrapper.findAll('li').map(li => li.get('label span').text());
  expect(titles()).toEqual(['open early', 'done early', 'open late', 'done late']);
  await wrapper.findAll('nav button').find(button => button.text() === 'open').trigger('click');
  expect(titles()).toEqual(['open early', 'open late']);
  await wrapper.findAll('nav button').find(button => button.text() === 'done').trigger('click');
  expect(titles()).toEqual(['done early', 'done late']);
});
