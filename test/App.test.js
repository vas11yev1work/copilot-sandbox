import { beforeEach, expect, test } from 'vitest';
import { mount } from '@vue/test-utils';
import App from '../src/App.vue';
import { saveItems } from '../src/storage.js';

beforeEach(() => localStorage.clear());

test('adds a task from the form', async () => {
  const wrapper = mount(App);
  await wrapper.find('input[aria-label="New task"]').setValue('Buy milk');
  await wrapper.find('form').trigger('submit');
  expect(wrapper.findAll('li').map(li => li.text())).toEqual([expect.stringContaining('Buy milk')]);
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
