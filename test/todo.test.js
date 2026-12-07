import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TodoList } from '../src/todo.js';

test('add creates an open task with a trimmed title', () => {
  const list = new TodoList();
  const item = list.add('  buy milk  ');
  assert.deepEqual(item, { id: 1, title: 'buy milk', done: false });
});

test('add rejects an empty title', () => {
  assert.throws(() => new TodoList().add('   '), /must not be empty/);
});

test('complete marks a task as done', () => {
  const list = new TodoList();
  list.add('write tests');
  list.complete(1);
  assert.equal(list.list({ status: 'done' }).length, 1);
});

test('remove deletes a task and ids are not reused', () => {
  const list = new TodoList();
  list.add('a');
  list.add('b');
  list.remove(2);
  assert.equal(list.add('c').id, 3);
});

test('list filters by status', () => {
  const list = new TodoList();
  list.add('open one');
  list.add('closed one');
  list.complete(2);
  assert.deepEqual(
    list.list({ status: 'open' }).map(i => i.title),
    ['open one'],
  );
});
