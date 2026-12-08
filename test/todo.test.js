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

  test('clearCompleted removes completed tasks and preserves open tasks and ids', () => {
    const list = new TodoList();
    const openOne = list.add('open one');
    const completedOne = list.add('completed one');
    const openTwo = list.add('open two');
    const completedTwo = list.add('completed two');
    list.toggle(completedOne.id);
    list.toggle(completedTwo.id);

    expect(list.clearCompleted()).toEqual([completedOne, completedTwo]);
    expect(list.items).toEqual([openOne, openTwo]);
    expect(list.items[0]).toBe(openOne);
    expect(list.items[1]).toBe(openTwo);
    expect(list.add('another open task').id).toBe(5);
  });

  test('clearCompleted returns an empty list when there are no completed tasks', () => {
    const list = new TodoList();
    const openTask = list.add('open task');

    expect(list.clearCompleted()).toEqual([]);
    expect(list.items).toEqual([openTask]);
  });

  test('clearCompleted removes and returns every task when all are completed', () => {
    const list = new TodoList();
    const first = list.add('first');
    const second = list.add('second');
    list.toggle(first.id);
    list.toggle(second.id);

    expect(list.clearCompleted()).toEqual([first, second]);
    expect(list.items).toEqual([]);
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
