import { describe, expect, test } from 'vitest';
import { TodoList, formatDueDate, isOverdue } from '../src/todo.js';

describe('TodoList', () => {
  test('add creates an open task with a trimmed title', () => {
    const list = new TodoList();
    expect(list.add('  buy milk  ')).toEqual({ id: 1, title: 'buy milk', done: false });
  });

  test('add rejects an empty title', () => {
    expect(() => new TodoList().add('   ')).toThrow(/must not be empty/);
  });

  test('rename trims the title and preserves other task properties', () => {
    const list = new TodoList([{ id: 1, title: 'old', done: true, dueDate: '2026-12-20' }]);
    expect(list.rename(1, '  new title  ')).toEqual({
      id: 1, title: 'new title', done: true, dueDate: '2026-12-20',
    });
    expect(list.find(1).title).toBe('new title');
  });

  test('rename rejects an empty title without changing the task', () => {
    const list = new TodoList([{ id: 1, title: 'old', done: false }]);
    expect(() => list.rename(1, '   ')).toThrow(/must not be empty/);
    expect(list.find(1).title).toBe('old');
  });

  test('rename rejects a missing task', () => {
    expect(() => new TodoList().rename(1, 'new')).toThrow(/Task 1 not found/);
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

  test('add stores an optional valid due date', () => {
    const list = new TodoList();
    expect(list.add({ title: 'milk', dueDate: '2028-02-29' }).dueDate).toBe('2028-02-29');
  });

  test('add treats an empty due date as absent', () => {
    expect(new TodoList().add({ title: 'milk', dueDate: '' }).dueDate).toBeUndefined();
  });

  test.each(['2027-02-29', '2026-04-31', '2026-1-01', '0000-01-01', 123])(
    'add rejects an invalid due date %s',
    dueDate => {
      expect(() => new TodoList().add({ title: 'milk', dueDate })).toThrow(/date/i);
    },
  );

  test('normalizes invalid stored dates without breaking legacy tasks', () => {
    const list = new TodoList([
      { id: 1, title: 'legacy', done: false },
      { id: 2, title: 'invalid', done: false, dueDate: '2026-02-30' },
      { id: 3, title: 'object', done: false, dueDate: {} },
    ]);
    expect(list.list().map(item => item.dueDate)).toEqual([undefined, undefined, undefined]);
  });

  test.each(['all', 'open', 'done'])('sorts %s tasks stably without changing stored order', status => {
    const list = new TodoList([
      { id: 1, title: 'undated', done: status === 'done' },
      { id: 2, title: 'late', done: status === 'done', dueDate: '2026-12-20' },
      { id: 3, title: 'early', done: status === 'done', dueDate: '2026-01-01' },
      { id: 4, title: 'same date', done: status === 'done', dueDate: '2026-01-01' },
      { id: 5, title: 'undated too', done: status === 'done' },
    ]);
    expect(list.list({ status }).map(item => item.id)).toEqual([3, 4, 2, 1, 5]);
    expect(list.items.map(item => item.id)).toEqual([1, 2, 3, 4, 5]);
  });

  test('formats calendar dates without shifting the day', () => {
    expect(formatDueDate('2026-12-20')).toBe('20 Dec');
  });

  test('only open tasks with dates before the local today are overdue', () => {
    const now = new Date(2026, 11, 20, 0, 30);
    expect(isOverdue({ dueDate: '2026-12-19', done: false }, now)).toBe(true);
    expect(isOverdue({ dueDate: '2026-12-20', done: false }, now)).toBe(false);
    expect(isOverdue({ dueDate: '2026-12-21', done: false }, now)).toBe(false);
    expect(isOverdue({ dueDate: '2026-12-19', done: true }, now)).toBe(false);
    expect(isOverdue({ done: false }, now)).toBe(false);
  });
});
