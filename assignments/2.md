# CampusStore — Week 3: Five Progressive Backend & Live Catalogue Assignments

**Strict syllabus: Weeks 1–3 only. Continue the same CampusStore project from Assignment 5.**

Prerequisites: [Assignments 1–5](1.md), [Week 2 notes](../docs-notes/week2.md), [Week 3 notes](../docs-notes/week3.md).

## Project premise

CampusStore's browsing interface currently uses bundled category and product arrays. The campus shop wants to update the catalogue centrally without changing the mobile app. Move the existing catalogue to a secure Supabase/PostgreSQL backend, verify the API independently, then integrate the same mobile UI with live data. This is still a browsing application, not a checkout system.

## Continuous delivery rules

- Use the same student-owned campusstore-mobile repository from Assignments 1–5. Do not start new POCs or copy QuickKart's grocery catalogue.
- Each milestone extends the previous one. Retain existing Home, search preview, tabs, navigation, reusable cards and ADD placeholder.
- Commit and push each milestone to main; create tags assignment-6 through assignment-10 and push them.
- Every submission: repository URL, milestone tag/commit link, two relevant screenshots, 30–60 second demo, README change summary and test evidence.
- Store SQL setup/seed scripts and non-sensitive test evidence in the repository. Never commit database passwords, secret/service-role keys, user access tokens or .env files. Include .env.example with empty values.
- Use your own Supabase development project. Do not modify the instructor's project or production data.
- Keep original campus data, labels and styling. No solutions are provided in this brief; use Week 3 notes for concepts and reference patterns.

**In scope:** PostgreSQL tables, constraints, identity, primary/foreign keys, INSERT/SELECT/UPDATE, filtering, sorting, JOIN, Data API, grants, RLS, Postman, Supabase JS SDK, Expo environment variables, useEffect, async queries, Promise.all, conditional states, ID normalization, FlatList and layout-only padding.

**Not taught / not required / DO NOT GRADE:** Context API, Redux, cart state, increment/decrement, persistence, authentication, storage uploads, realtime, custom Express backend, payments, checkout, actual product search UI, advanced libraries. ADD still triggers a product-specific placeholder alert.

## Milestone progression

~~~text
A5  Local catalogue (existing)
 ↓
A6  Supabase project + relational schema
 ↓
A7  Seed campus catalogue + SQL exercises
 ↓
A8  Secure Data API + Postman verification
 ↓
A9  Expo SDK integration + live Home categories
 ↓
A10 Live category products + robust two-column grid
~~~

Each assignment carries 20 marks. Week 3 total: 100 marks, separate from the earlier 100-mark A1–A5 rubric.

## Assignment 6 — Build the CampusStore Database

**Concepts:** BaaS, PostgreSQL, schema, tables, columns, identity, primary/foreign keys, constraints.  
**Effort:** 60–90 minutes. **Marks:** 20.

### Student problem statement

Your campus store has been maintaining its catalogue inside app source files. Design a relational backend that can represent the same campus categories and products without orphaned records or invalid prices.

### Requirements

1. Create your own Supabase project and inspect Table Editor, SQL Editor and Data API settings.
2. Enable Data API; prefer explicit table exposure and enable RLS where available. Client access is not required at this milestone.
3. Create public.category with generated numeric id (primary key), unique non-null name, non-null image URL and created_at default.
4. Create public.products with generated numeric id, name, image, quantity, price and required category_id referencing category.id.
5. Use a numeric price with nonnegative validation, and a foreign key that prevents deleting a referenced category. Stock and availability columns are optional; if added, give them appropriate defaults and nonnegative stock validation.
6. Enable RLS on both tables; do not create broad write policies.
7. Save reproducible schema SQL under database/ and document the one-to-many relationship in README. UI or SQL table creation is acceptable, but do not execute duplicate creation statements.

### Acceptance cases

- Both tables exist with the exact names category and products.
- Primary keys are unique, and a new record can receive a generated ID.
- Required fields cannot be null; a negative price and an invalid category reference are rejected in a controlled test.
- RLS is enabled; no private credentials appear in submitted files.
- A5 app remains intact and uses local arrays for now.

### Assessment /20

Project and schema setup 4; column types and constraints 6; foreign key and relationship explanation 5; RLS enabled and reproducible documentation 5.

**Submission tag:** assignment-6.

## Assignment 7 — Seed and Query a Real Campus Catalogue

**Concepts:** INSERT, SELECT, WHERE, ORDER BY, ILIKE, JOIN, COUNT, GROUP BY, UPDATE.  
**Effort:** 90–120 minutes. **Marks:** 20.

### Student problem statement

The campus shop needs initial inventory for the new database. Migrate your original campus-themed categories and products, expand the catalogue and provide queries that answer everyday stock-listing questions.

### Requirements

1. Insert at least 5 original campus categories (for example stationery, snacks, study gear, bottles and room essentials).
2. Insert at least 15 distinct products, with at least 2 in each populated category and at least one category containing an odd number of products (3 or 5).
3. Use actual generated category IDs or resolve them from category names; do not assume sequential IDs.
4. Include numeric prices, meaningful pack-size descriptions and valid HTTPS image URLs. Raster placeholders are acceptable when a real photo is unavailable; label them as temporary.
5. Save seed SQL under database/. Demonstrate one manual Table Editor insertion and batch SQL insertion without duplicating the same rows.
6. Save a separate SQL query exercise file answering:
   - List all categories and all products.
   - List products belonging to one selected category.
   - Find products by a case-insensitive partial name.
   - List products priced below ₹100 and sort products by ascending price.
   - Join products to category names.
   - Count products per category, including categories without products.
   - Update one product's image URL using a targeted WHERE clause and verify the updated row.
7. Document query results and avoid unintended duplicate seeds. Do not perform destructive bulk updates.

### Acceptance cases

- Required category and product counts are met, and every product references a valid category.
- At least one odd-count category exists for later UI testing.
- Filter, search, sort, JOIN and aggregate results match the actual data.
- Targeted image update changes only the intended record.
- SQL files and screenshots contain no credentials. The app still works as before.

### Assessment /20

Original seed data and coverage 6; referential integrity 4; SQL queries 7; targeted update and documentation 3.

**Submission tag:** assignment-7.

## Assignment 8 — Secure and Test the CampusStore Data API

**Concepts:** project URL, publishable key, anon/authenticated roles, Data API exposure, grants, RLS, Postman.  
**Effort:** 90–120 minutes. **Marks:** 20.

### Student problem statement

The campus catalogue should be publicly readable, but customers must not be able to alter product prices or create products. Configure a read-only API and demonstrate the difference between a public client key and actual database permissions.

### Requirements

1. Locate your project URL and publishable key in Supabase. Explain why neither the database password nor secret/service-role key belongs in the client.
2. Enable Data API access for category and products only as needed; verify public schema exposure.
3. Configure anon and authenticated roles with SELECT privileges on the two catalogue tables and no INSERT, UPDATE or DELETE privileges on them.
4. Keep RLS enabled and create suitable SELECT policies for both tables. If your schema includes is_available, expose only available products; otherwise permit reads of intentionally public catalogue rows.
5. Save permission and policy SQL, and verify actual privileges and policies. Inspect existing policies instead of adding duplicates.
6. In Postman, use your publishable key in the apikey header and your project URL; do not use a privileged key. Test GET all categories, GET all products, GET products filtered by an actual category ID, and GET products filtered/sorted by price.
7. In your development project, attempt a no-op PATCH of a product price using the guest key. Verify writes are denied (permission error/401/403), then check the product remains unchanged. If using is_available, demonstrate that a temporarily disabled product disappears from public reads and restore it.
8. Submit redacted request/response evidence and a short explanation distinguishing table exposure, operation privileges and row policies.

### Acceptance cases

- Public GET requests return the expected JSON rows and category filters work.
- Both client roles have read access but no write privileges; RLS remains enabled.
- Guest write test is denied; database values are unchanged.
- No private keys or actual tokens appear in code, Postman exports or screenshots.
- No mobile SDK integration is required yet.

### Assessment /20

Data API setup 4; grants and RLS 7; Postman read verification 5; denied write/security explanation 4.

**Submission tag:** assignment-8.

## Assignment 9 — Connect Expo and Load Live Categories

**Concepts:** SDK installation, .env, EXPO_PUBLIC variables, createClient, useEffect, state, loading/error/empty states, type normalization.  
**Effort:** 90–120 minutes. **Marks:** 20.

### Student problem statement

The backend is ready. Replace HomeScreen's local category array with categories fetched from Supabase so the campus administrator can add or edit categories without rebuilding the app.

### Requirements

1. Install @supabase/supabase-js. Create a root utils/supabase.ts client module using EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY. Use the publishable key only.
2. Add .env.example with blank placeholders and ensure .env is ignored. Missing configuration must produce a readable error rather than a crash.
3. Move Category to src/types/category.ts. Preserve id, name and image. Normalize numeric database IDs to strings when storing fetched categories for navigation.
4. Use useState and useEffect in HomeScreen to fetch category rows once per mount, explicitly selecting required fields. Handle data and errors and guard against stale updates after cleanup.
5. Display loading, request error and empty catalogue states. Continue rendering the reusable CategoryCard grid from fetched state; do not hardcode category cards or silently fall back to local arrays.
6. Preserve search preview, clear button, tabs and existing category navigation.
7. Intermediate migration checkpoint: the CategoryScreen can temporarily keep its A5 local product data, but document this limitation. Keep its category lookup compatible with actual DB IDs for existing categories (for example align temporary local records with the seeded IDs). Full removal of local catalogue arrays and dynamic product routes is A10.

### Acceptance cases

- Home loads categories from the student's own Supabase project.
- Editing an existing category name or image in the database and remounting Home shows the updated data without a source edit.
- Missing configuration and failed reads display meaningful errors.
- Home's empty catalogue path is handled, including a safe demonstration with a test project or controlled empty response.
- Existing Home interactions and navigation remain functional for the matched test categories.
- No secret key or .env is committed.

### Assessment /20

SDK and environment setup 5; typed asynchronous fetch and cleanup 6; loading/error/empty states 5; reusable UI and regression/demo 4.

**Submission tag:** assignment-9.

## Assignment 10 — Complete the Live Product Catalogue

**Concepts:** dynamic route parameters, server-side eq filtering, maybeSingle, Promise.all, useEffect dependencies, ID normalization, FlatList, conditional rendering.  
**Effort:** 120–150 minutes. **Marks:** 20.

### Student problem statement

Finish the migration. Every category should display its latest products from the database, with the same clean navigation and grid experience as A5. Handle realistic empty, error and invalid-route scenarios without introducing cart logic.

### Requirements

1. Move Product to src/types/product.ts with id, name, image, category_id, quantity and numeric price. Replace categoryId with category_id consistently.
2. In src/app/category/[id].tsx, read the route ID and use Supabase to request category details and products filtered by category_id. Use maybeSingle for category details and Promise.all for independent queries.
3. Fetch again when the route ID changes. Reset stale category/products and distinguish loading, request failure, category not found and valid empty catalogue. Guard against stale asynchronous responses.
4. Normalize database IDs to strings and price to a number. Render real database images and preserve the reusable ProductCard.
5. Keep the two-column FlatList with stable keys, title, real product count and empty-state component. Fix the stretched last card for odd counts using a layout-only empty cell; never insert a fake database product.
6. Remove local catalogue data files and all runtime imports/fallbacks that depend on them. All categories and products must now originate from Supabase.
7. ADD must remain a product-specific placeholder alert. No cart, counters, authentication or persistence.
8. Test category switching and Back navigation; update one product's name, price or image in Supabase and reopen its category to verify the update. Document known image URL/network limitations.
9. Update README with architecture, schema relationship, setup instructions, environment placeholders, security model, test scenarios and screenshots.

### Acceptance cases

- Every populated category displays only its matching products from Supabase.
- A newly inserted product becomes visible after reopening its category, without editing source files.
- Loading and request errors are distinct from an empty category or invalid ID.
- A valid empty category has a clear empty message. Use a temporary test category with zero products and remove it afterward if desired.
- An unknown validly formatted numeric ID displays Category not found without a crash.
- Odd-count grids retain equal-width cards and header count excludes the layout cell.
- Product-specific ADD placeholder, Back, tabs and Home search preview work.
- TypeScript check and Expo demo succeed in the student's environment.

### Assessment /20

Server-filtered fetching and route dependencies 6; typed data migration and removal of mocks 4; state handling 4; grid and reusable cards 4; documentation/regression 2.

**Submission tag:** assignment-10.

## Final rubric — Week 3 (100 marks)

| Assignment | Focus | Marks |
|---|---|---:|
| A6 | Supabase relational schema | 20 |
| A7 | Seed data and SQL | 20 |
| A8 | Data API security and Postman | 20 |
| A9 | SDK and live categories | 20 |
| A10 | Live product catalogue | 20 |
| Total | | 100 |

Assess functionality, correct backend permissions and student understanding before cosmetic polish. Do not grade untaught features. A screenshot alone is not proof of security; inspect grants, policies and denied-write evidence. If an external image host fails, evaluate the student's data model and rendering separately.

## Final expected tree (representative)

~~~text
campusstore-mobile/
  database/
    schema.sql
    seed.sql
    queries.sql
    permissions.sql
  utils/
    supabase.ts
  src/
    app/
      _layout.tsx
      (tabs)/
        _layout.tsx
        index.tsx
        explore.tsx
      category/
        [id].tsx
    components/
      CategoryCard.tsx
      ProductCard.tsx
    types/
      category.ts
      product.ts
  .env.example
  .gitignore
  README.md
~~~

## Classroom viva prompts

1. Why is a hosted relational database better for a centrally managed catalogue than bundled arrays?
2. What is the difference between Supabase and PostgreSQL?
3. How do primary and foreign keys protect product relationships?
4. Why use numeric price and text quantity?
5. What is the difference between a database grant and an RLS policy?
6. Why is a publishable key allowed in the mobile bundle?
7. Why test with a guest key instead of a secret key?
8. Why does a SQL Editor query not prove public API access?
9. What does useEffect's dependency array control?
10. How do eq and maybeSingle differ from local filter and find?
11. Why normalize numeric IDs before route navigation?
12. How does Promise.all help when fetching category and products?
13. Why are loading, error, empty and not-found distinct states?
14. Why does the empty grid cell belong only to the UI?
15. Does pressing ADD write anything to the database at this milestone?

**End of Week 3:** CampusStore is a secure, read-only, live catalogue. Shopping cart features are reserved for the next teaching milestone.
