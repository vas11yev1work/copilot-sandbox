#!/usr/bin/env node
import { load, save } from './store.js';

const [command, ...args] = process.argv.slice(2);
const list = load();

function print(items) {
  if (items.length === 0) {
    console.log('Nothing here.');
    return;
  }
  for (const item of items) {
    console.log(`${item.done ? '[x]' : '[ ]'} ${item.id}. ${item.title}`);
  }
}

switch (command) {
  case 'add':
    console.log('Added:', list.add(args.join(' ')).title);
    break;
  case 'done':
    list.complete(Number(args[0]));
    break;
  case 'rm':
    list.remove(Number(args[0]));
    break;
  case 'ls':
    print(list.list({ status: args[0] }));
    break;
  default:
    console.log('Usage: todo add <title> | done <id> | rm <id> | ls [open|done]');
    process.exit(command ? 1 : 0);
}

save(list);
