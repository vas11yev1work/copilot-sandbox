import { describe, expect, test } from 'vitest';
import { TodoList } from '../src/todo.js';

describe('TodoList', () => {
  test('add creates an open task with a trimmed title', () => {
    const list = new TodoList();
    expect(list.add('  buy milk  ')).toEqual({ id: 1, title: 'buy milk', done: false });
  });

  test('add rejects an empty title', () => {
    expect(() => new TodoList().add('   ')).toThrow(/must not be empty/);
  });

  test('toggle flips done', () => {
    const list = new TodoList();
    list.add('write tests');
    expect(list.toggle(1).done).toBe(true);
    expect(list.toggle(1).done).toBe(false);
  });

  test('remove deletes a task and ids are not reused', () => {
    const list = new TodoList();
    list.add('a');
    list.add('b');
    list.remove(2);
    expect(list.add('c').id).toBe(3);
  });

  test('list filters by status', () => {
    const list = new TodoList();
    list.add('open one');
    list.add('closed one');
    list.toggle(2);
    expect(list.list({ status: 'open' }).map(i => i.title)).toEqual(['open one']);
  });

  test('remaining counts only open tasks', () => {
    const list = new TodoList();
    list.add('open one');
    list.add('closed one');
    list.add('open two');
    list.toggle(2);
    expect(list.remaining()).toBe(2);
  });
});
