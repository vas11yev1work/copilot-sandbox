import { beforeEach, expect, test } from 'vitest';
import { mount } from '@vue/test-utils';
import App from '../src/App.vue';

beforeEach(() => localStorage.clear());

test('adds a task from the form', async () => {
  const wrapper = mount(App);
  await wrapper.find('input[aria-label="New task"]').setValue('Buy milk');
  await wrapper.find('form').trigger('submit');
  expect(wrapper.findAll('li').map(li => li.text())).toEqual([expect.stringContaining('Buy milk')]);
});
