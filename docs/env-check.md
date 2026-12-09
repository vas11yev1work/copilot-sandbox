# Environment check

| Check | Result |
|---|---|
| `curl -sS -o /dev/null -w "%{http_code}\n" --max-time 15 https://example.com` | Stderr: `curl: (6) Could not resolve host: example.com`; stdout: `000`; exit code: 6 |
| `node_modules` existed before installation | No |
| `npm ci` | Succeeded |
| `npm test` | Succeeded; 3 test files and 68 tests passed; exit code: 0 |
