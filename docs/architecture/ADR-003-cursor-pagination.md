# ADR 003 – Cursor‑based Pagination

**Status:** Accepted

**Context:**
API endpoints returning large collections need efficient pagination that works with real‑time data changes.

**Decision:**
Implement **cursor‑based pagination** using opaque tokens rather than offset/limit.

**Reasons:**
- Avoids skipping or duplicating records when new items are inserted between requests.
- Scales better for large tables as it can use indexed columns.
- Consistent with GraphQL Relay style and modern REST best practices.

**Consequences:**
- Responses will include `nextCursor` and `previousCursor` fields.
- Clients will pass `cursor` query parameter to request subsequent pages.
- Backend will decode the cursor (e.g., base64 encoded primary key) to apply `WHERE` clause.

**References:**
- https://restfulapi.net/pagination/#cursor-based-pagination
- https://graphql.org/learn/pagination/#pagination-and-edges
