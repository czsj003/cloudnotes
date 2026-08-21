# Cloud Notes QA Checklist

## Test Account

Use a dedicated test account. Do not include passwords in Git-tracked files.

## Application Startup and Authentication

- [ ] Backend connects to MongoDB and `GET /api/health` returns HTTP 200.
- [ ] Frontend communicates with the backend without unexpected console errors.
- [ ] Registration, login, logout, and session restoration work.
- [ ] Duplicate registration and invalid credentials are rejected.
- [ ] Protected and public-only redirects work.
- [ ] Invalid tokens end the session and repeated auth requests return HTTP 429.

## Dashboard

- [ ] Note count, file count, storage totals, and recent items are correct.
- [ ] Storage remaining is not negative.
- [ ] Warnings appear at 80, 95, and 100 percent.

## Notes

- [ ] Create, edit, delete, validation, tags, search, sorting, and pagination work.
- [ ] One user cannot access another user's note.

## File Vault

- [ ] Upload, progress, metadata editing, search, sorting, and pagination work.
- [ ] Empty, oversized, unsupported, mismatched, or invalid files are rejected.
- [ ] Presigned downloads and permanent deletion work.
- [ ] Quota limits and user-level isolation are enforced.

## Error Handling, Accessibility, and Layout

- [ ] Network, timeout, HTTP 429, 404, and unexpected React errors are readable.
- [ ] Production API responses do not expose stack traces.
- [ ] Keyboard navigation, focus, dialogs, Toasts, and announcements work.
- [ ] Forms and progress indicators use accessible semantics.
- [ ] Layout works at 1440, 1024, 768, 390, and 320 pixels.

## Automated Verification

```bash
cd backend
npm run check
npm run test:all
npm audit
```

```bash
cd frontend
npm run check
npm audit
```

## Release Decision

- [ ] All automated and critical manual checks pass.
- [ ] Audits have no unresolved high-risk vulnerabilities.
- [ ] Secrets are excluded from Git.
- [ ] Production environment variables and health checks are documented.
