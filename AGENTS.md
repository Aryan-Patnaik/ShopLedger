# Repository Guidelines

## Project Structure & Module Organization

- `server.js` starts the Express app and mounts API routes; `routes/` contains product, order, customer, and report handlers.
- `lib/` holds pricing, tax, coupon, inventory, order, Khata ledger, storage, invoice, report, and date logic. Keep business rules in these helpers rather than duplicating them in routes.
- `config.js` contains shop, tax, coupon, and inventory settings. `data/db.json` is the file-backed application store.
- `public/` contains the HTML, CSS, and browser JavaScript UI. `docs/` contains project documentation. There is currently no test directory.

## Build, Test, and Development Commands

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs `node server.js`; the app listens on `PORT` or port 3000.
- There is no build script. `npm test` is a placeholder that exits with an error; no test framework or test suite is configured.

## Coding Style & Naming

Follow the existing CommonJS style: two-space indentation, single-quoted strings, semicolons, and lower-case file names such as `routes/orders.js`. Export reusable logic from `lib/` with `module.exports`/ `exports`; use descriptive camelCase function names. No formatter or linter is configured, so match nearby code and keep route handlers focused on request flow.

## Testing Guidelines

When adding tests, first choose and configure a test runner and replace the placeholder `test` script. Cover pricing, GST, coupon, stock, and Khata edge cases, then add route-level checks for order creation and cancellation. Do not treat the current `npm test` result as a passing test run.

## Commit & Pull Request Guidelines

Recent Git subjects are short, descriptive, and mostly lower-case (for example, “invoice page for accountant”); no consistent issue-ID or conventional-prefix format appears. Use a concise subject describing the behavior changed. PRs should explain the change and verification performed, link a relevant issue when available, include screenshots for UI changes, and call out changes to persisted data or configuration.

## Security & Data Handling

Do not commit real credentials; `config.js` currently contains an admin key and shop details. Treat `data/db.json` as operational customer and transaction data, and avoid including its contents in logs, screenshots, or pull requests.
