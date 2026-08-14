# Day 10 Notes

## Goal

Build the File Vault frontend and connect it to the protected file API so
authenticated users can manage their private AWS S3 files from the browser.

## Completed

- Added frontend TypeScript types and Axios functions for file list, detail,
  upload, metadata update, presigned download, and delete operations.
- Added a File Vault page with upload progress, file cards, search, tag
  filtering, sorting, pagination, loading, empty, and request-error states.
- Added a file detail page for metadata review, tag and description editing,
  secure download, and confirmed deletion.
- Added File Vault routes and navigation links to the protected application
  shell and dashboard.
- Added file-size formatting, download triggering, reusable metadata
  validation, and responsive File Vault styling.
- Fixed file uploads by removing the global JSON `Content-Type` header from
  the shared Axios client. Axios can now create a valid multipart boundary.
- Gave uploads a 60-second request timeout while keeping normal API requests
  at 10 seconds.
- Fixed presigned downloads that could be blocked as asynchronous popups by
  triggering the attachment in the current tab.
- Made the shared pagination component accept page-specific accessible labels.
- Fixed a mobile horizontal overflow caused by the visually hidden file input
  inheriting the normal form input width.
- Updated the vulnerable transitive `nanoid` package; both dependency audits
  now report zero known vulnerabilities.
- Tested login, File Vault navigation, real S3 upload, list refresh, detail
  loading, metadata update, presigned download, delete cancellation, and final
  deletion. The temporary test object and metadata were removed afterward.

## Tech Stack

- React 19
- TypeScript
- React Router
- Axios and FormData
- React Hook Form and Zod
- AWS S3 presigned URLs
- Express and MongoDB file APIs
- CSS responsive layouts

## Next Step

Build the dashboard statistics API and UI for note count, file count, storage
used, recent files, and recently edited notes.
