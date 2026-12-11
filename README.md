# copilot-sandbox

A tiny TODO web app built with Vue 3 and Vite. It exists to practice GitHub Copilot cloud agent: research and plan in the Agents tab, assign issues, review agent pull requests.

## Screenshot

![TODO app](docs/screenshot.png)

## Run it

Requires Node.js 20 or newer.

```sh
npm install
npm run dev      # opens the app at http://localhost:5173
npm test         # unit and component tests (Vitest)
npm run build    # production build into dist/
```

Tasks are kept in the browser's `localStorage`.
Use a task's Edit button or double-click its title to edit it; press Enter to save or Escape to cancel. Empty titles are not saved.

For deployment, see the [Cloudflare Workers Static Assets guide](docs/deploy-cloudflare.md).

## Layout

- `src/todo.js`: the `TodoList` class with all list logic (add, rename, toggle, remove, list, remaining). No Vue inside, so it is easy to test.
- `src/storage.js`: loads and saves the list in `localStorage`.
- `src/App.vue`: the page: form, list, filters (all, open, done) and the "items left" counter.
- `src/components/`: `TodoForm.vue` and `TodoItem.vue`.
- `test/`: Vitest tests for the logic and the app.
