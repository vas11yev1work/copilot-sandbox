import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { TodoList } from './todo.js';

// The file sits next to wherever the CLI is run, which keeps the sandbox free of config.
const DEFAULT_PATH = 'todos.json';

export function load(path = DEFAULT_PATH) {
  if (!existsSync(path)) return new TodoList();
  return new TodoList(JSON.parse(readFileSync(path, 'utf8')));
}

export function save(list, path = DEFAULT_PATH) {
  writeFileSync(path, JSON.stringify(list.items, null, 2) + '\n');
}
