# copilot-sandbox

A tiny command-line TODO list. It exists to practice GitHub Copilot cloud agent: research and plan in the Agents tab, assign issues, review agent pull requests.

## Usage

Requires Node.js 20 or newer. There are no dependencies.

```sh
node src/cli.js add Buy milk
node src/cli.js ls
node src/cli.js done 1
node src/cli.js ls open
node src/cli.js rm 1
```

Tasks are saved to `todos.json` in the current folder.

## Tests

```sh
npm test
```

## Layout

- `src/todo.js`: the `TodoList` class (add, complete, remove, list).
- `src/store.js`: loads and saves the list as JSON.
- `src/cli.js`: the command-line interface.
- `test/`: tests run with the built-in `node:test` runner.
