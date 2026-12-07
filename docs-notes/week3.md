# QuickKart — Week 3 Student Notes: Supabase, PostgreSQL and Live Product Catalogue

> **Read in order and implement in stages.** Continue from [Week 2: Navigation, Product Models and FlatList](week2.md). This document covers the current classroom repository, not future cart functionality.

## Learning outcomes

By the end of this week, you should be able to create a Supabase project, model relational data, insert and query records, explain primary and foreign keys, configure the Data API and row-level security, test REST endpoints in Postman, connect Expo to Supabase, fetch real categories and products, handle asynchronous UI states and build a consistent two-column product grid.

## 1. From Week 2 to Week 3

In Week 2 we used local TypeScript arrays, categories.find() and products.filter(). Navigation and ProductCard already existed. Local data is bundled with the application, so changes require a code update. This week the backend becomes the source of truth.

~~~text
Week 2: Home → local categories → dynamic route → local products.filter → ProductCard

Week 3: React Native → Supabase SDK → HTTPS Data API → PostgreSQL
                                           │
                                    grants and RLS
        Home → category ID → CategoryScreen → filtered products → FlatList
~~~

A Backend as a Service (BaaS) provides managed backend capabilities. Supabase is the platform and PostgreSQL is its relational database engine. The mobile client calls an HTTPS API; it does not connect directly to the database using a password.

| Traditional MERN | Supabase |
|---|---|
| MongoDB | PostgreSQL |
| Express routes and controllers | Generated Data API (PostgREST) |
| Custom authentication | Supabase Auth (later) |
| Middleware authorization | Database grants and RLS |
| Cloud file uploads | Storage (later) |

Supabase reduces infrastructure work, not the need for data modelling, permissions, and trusted business logic.

## 2. Create your Supabase project

1. Open [Supabase Dashboard](https://supabase.com/dashboard) and sign in.
2. Create an organization if needed, then select New project.
3. Name it quick-kart-your-name, choose a nearby region and an appropriate development plan.
4. Generate a strong database password and store it privately.
5. Enable Data API, disable automatic exposure of new tables where offered, and enable automatic RLS where offered.
6. Create the project and inspect the dashboard.

| Dashboard area | Purpose |
|---|---|
| Table Editor | Create tables, add and edit records |
| SQL Editor | Execute PostgreSQL queries |
| Database / Policies | Constraints, roles and RLS |
| Connect / API Keys / Data API settings | Project URL, keys and API exposure |
| Authentication / Storage / Realtime | Future topics |

Dashboard labels may vary. Do not share the database password, secret key or connection string.

## 3. PostgreSQL fundamentals

| MongoDB | PostgreSQL |
|---|---|
| Collection | Table |
| Document | Row |
| Field | Column |
| _id | Primary key |
| Reference / populate | Foreign key / JOIN |

A schema is a namespace; our tables live in public. The schema name public does not itself grant anyone access.

| Data type | Example |
|---|---|
| text | Dairy, image URL, 500 ml |
| bigint / int8 | Generated numeric ID |
| integer / int4 | Stock count |
| numeric(10,2) | Price with two decimal places |
| boolean | Availability flag |
| timestamptz | Creation time |

A primary key uniquely identifies a row and cannot be null. A foreign key requires a matching referenced row. NOT NULL prevents missing values; UNIQUE prevents duplicates; CHECK validates a condition. DEFAULT supplies a value when a column is omitted; identity generates IDs automatically.

## 4. Design and create the catalogue tables

**Important:** the current app queries the singular table name `category` and plural `products`. Use those exact names. The following is a recommended fresh-project schema based on the class walkthrough; the app requires the id, name, image, category_id, quantity and price columns shown. Optional stock, availability and timestamp columns are included for database practice. Inspect existing tables before applying any SQL; do not recreate populated tables or assume existing IDs.

~~~mermaid
erDiagram
    CATEGORY ||--o{ PRODUCTS : contains
    CATEGORY {
        bigint id PK
        text name
        text image
    }
    PRODUCTS {
        bigint id PK
        bigint category_id FK
        text name
        numeric price
        text quantity
        text image
    }
~~~

### 4.1 Table Editor method

Go to Table Editor → public → New table. Create category with RLS enabled.

| Column | Type | Setting |
|---|---|---|
| id | int8 | Primary key, identity |
| name | text | NOT NULL, UNIQUE |
| image | text | NOT NULL |
| created_at | timestamptz | Default now() |

Create products with RLS enabled.

| Column | Type | Setting |
|---|---|---|
| id | int8 | Primary key, identity |
| name | text | NOT NULL |
| category_id | int8 | NOT NULL, FK → category.id |
| quantity | text | NOT NULL |
| price | numeric | NOT NULL, nonnegative |
| image | text | NOT NULL |
| stock | int4 | Default 0, nonnegative |
| is_available | bool | Default true |
| created_at | timestamptz | Default now() |

In Foreign Keys, reference public.category(id) from products.category_id. ON UPDATE CASCADE keeps references consistent if an ID changes; ON DELETE RESTRICT prevents deleting a category with dependent products. Keep Realtime off for now. If using the SQL method below, skip UI creation.

### 4.2 SQL Editor alternative (fresh projects only)

~~~sql
CREATE TABLE public.category (
  id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  image text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.products (
  id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  category_id bigint NOT NULL REFERENCES public.category(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  quantity text NOT NULL,
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  image text NOT NULL,
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  is_available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.category ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
~~~

A category can contain many products; each product belongs to one category. Package quantity (500 ml) is not inventory stock (50 packets). Price is numeric, not a string containing a rupee symbol.

## 5. Insert categories and products

Seeding means inserting initial development data. You can insert a row through Table Editor → Insert → Insert row. Leave identity ID and created_at to defaults when configured. For Dairy, enter the name and a direct image URL. Alternatively run the complete seed below. Do not run both methods for the same records.

### 5.1 Six categories

~~~sql
INSERT INTO public.category (name, image)
VALUES
 ('Dairy', 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=300'),
 ('Fruits', 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=300'),
 ('Vegetables', 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=300'),
 ('Bakery', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300'),
 ('Snacks', 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=300'),
 ('Beverages', 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=300')
ON CONFLICT (name) DO NOTHING;

SELECT id, name, image FROM public.category ORDER BY id;
~~~

ON CONFLICT requires the unique name constraint in the suggested schema. Actual generated IDs may differ; never assume Dairy is ID 1.

### 5.2 Twenty sample products

The following reproduces the classroom catalogue names and illustrative prices. Image links are example external photos, sometimes generic rather than branded packaging. They have not been live-verified and can change. Replace broken links with working HTTPS image URLs. Run once on an empty products table; product names are not unique and rerunning inserts duplicates. The join resolves actual category IDs rather than hardcoding them.

~~~sql
INSERT INTO public.products (name, category_id, quantity, price, image)
SELECT v.name, c.id, v.quantity, v.price, v.image
FROM (VALUES
 ('Dairy','Amul Fresh Milk','500 ml',30,'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400'),
 ('Dairy','Amul Butter','100 g',60,'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400'),
 ('Dairy','Fresh Paneer','200 g',95,'https://placehold.co/300x300/png?text=Paneer'),
 ('Dairy','Greek Yogurt','400 g',120,'https://placehold.co/300x300/png?text=Yogurt'),
 ('Fruits','Fresh Bananas','6 pcs',45,'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400'),
 ('Fruits','Red Apples','1 kg',180,'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400'),
 ('Fruits','Sweet Oranges','1 kg',100,'https://images.unsplash.com/photo-1547514701-42782101795e?w=400'),
 ('Vegetables','Fresh Tomatoes','500 g',35,'https://images.unsplash.com/photo-1546470427-e5b89cd551b8?w=400'),
 ('Vegetables','Potatoes','1 kg',40,'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400'),
 ('Vegetables','Fresh Onions','1 kg',45,'https://images.unsplash.com/photo-1508747703725-719777637510?w=400'),
 ('Bakery','Brown Bread','400 g',55,'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400'),
 ('Bakery','Chocolate Muffins','4 pcs',120,'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=400'),
 ('Bakery','Butter Croissant','2 pcs',90,'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400'),
 ('Snacks','Lays Classic Salted','52 g',20,'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400'),
 ('Snacks','Kurkure Masala Munch','75 g',20,'https://placehold.co/300x300/png?text=Kurkure'),
 ('Snacks','Oreo Biscuits','120 g',40,'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400'),
 ('Snacks','Cadbury Dairy Milk','50 g',50,'https://images.unsplash.com/photo-1511381939415-e44015466834?w=400'),
 ('Beverages','Coca Cola','750 ml',45,'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400'),
 ('Beverages','Tropicana Orange Juice','1 L',120,'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400'),
 ('Beverages','Red Bull Energy Drink','250 ml',125,'https://placehold.co/300x300/png?text=Red+Bull')
) AS v(category_name, name, quantity, price, image)
JOIN public.category AS c ON c.name = v.category_name;

SELECT COUNT(*) FROM public.category;
SELECT COUNT(*) FROM public.products;
~~~

Expected fresh seed: 6 categories and 20 products, with counts 4, 3, 3, 3, 4, 3. If a category is missing the join omits its products; verify counts. Stock defaults to zero in this example; catalogue reads do not filter stock. The explicit PNG placeholders are temporary where no suitable photo link is established.

### 5.3 Query and update data

~~~sql
SELECT * FROM public.products;

SELECT * FROM public.products
WHERE category_id = (SELECT id FROM public.category WHERE name = 'Fruits');

SELECT * FROM public.products WHERE name ILIKE '%milk%';
SELECT * FROM public.products ORDER BY price ASC;
SELECT * FROM public.products WHERE price < 50;

SELECT p.name, p.price, c.name AS category_name
FROM public.products AS p
JOIN public.category AS c ON p.category_id = c.id;

SELECT c.name, COUNT(p.id) AS total_products
FROM public.category AS c
LEFT JOIN public.products AS p ON p.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

UPDATE public.products
SET image = 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400'
WHERE name = 'Fresh Bananas'
RETURNING id, name, image;
~~~

SELECT chooses columns, WHERE filters, ORDER BY sorts, JOIN relates rows, GROUP BY aggregates. LEFT JOIN retains categories with zero products. ILIKE performs case-insensitive pattern matching. UPDATE changes existing records; always use a deliberate WHERE clause.

## 6. Data API, API keys and Row Level Security

### 6.1 Connection options

Dashboard → Connect or Settings → API Keys / Data API. Copy your own project URL and publishable key. Direct connections and poolers are for trusted database clients/servers; our Expo client uses the SDK and HTTPS Data API. Do not embed the database password or secret key.

| Key | Usage |
|---|---|
| sb_publishable_... | Public client; restricted by grants and RLS |
| sb_secret_... | Trusted backend only; privileged |
| Legacy anon | Older public client key |
| Legacy service_role | Older privileged key; never in mobile app |

A publishable key identifies access to the project, not a logged-in user. Unauthenticated requests run as anon. Authenticated sessions use a user access token and normally the authenticated database role. A public key is not the security boundary.

### 6.2 Expose tables and configure grants

If Table Editor shows "This table cannot be accessed via the Data API", open Data API settings from the warning. Enable Data API, expose public schema and toggle on category and products under Exposed tables where applicable. Review grants after exposure.

For a dedicated development catalogue project, make these tables read-only for client roles:

~~~sql
REVOKE ALL PRIVILEGES ON TABLE public.category, public.products
FROM PUBLIC, anon, authenticated;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.category, public.products TO anon, authenticated;
~~~

GRANT controls which operations are permitted; RLS determines which rows are visible. Review inherited or column-level privileges separately in an existing project. SQL Editor usually runs with privileged access, so a successful SQL Editor SELECT does not prove the client can read.

### 6.3 Enable RLS and create SELECT policies

RLS evaluates policy expressions against rows. When enabled with no applicable policy, ordinary clients cannot see rows. Do not disable RLS to fix an empty response.

~~~sql
ALTER TABLE public.category ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read categories"
ON public.category FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "Anyone can read available products"
ON public.products FOR SELECT TO anon, authenticated
USING (is_available = true);
~~~

The second policy assumes the suggested is_available column. For an existing minimal public catalogue without this field, use USING (true) instead, only for intentionally public catalogue rows. Create policies once, or inspect and update existing policies; multiple permissive policies combine with OR. Do not create client write policies. In the UI select custom policy, SELECT, target roles anon/authenticated, and the corresponding USING expression.

### 6.4 Verify

~~~sql
SELECT tablename, rowsecurity FROM pg_tables
WHERE schemaname = 'public' AND tablename IN ('category','products');

SELECT tablename, policyname, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public' AND tablename IN ('category','products');

SELECT role_name, table_name,
  has_table_privilege(role_name, table_name, 'SELECT') AS can_read,
  has_table_privilege(role_name, table_name, 'INSERT') AS can_insert,
  has_table_privilege(role_name, table_name, 'UPDATE') AS can_update,
  has_table_privilege(role_name, table_name, 'DELETE') AS can_delete
FROM (VALUES ('anon'), ('authenticated')) AS r(role_name)
CROSS JOIN (VALUES ('public.category'), ('public.products')) AS t(table_name);
~~~

Expected: RLS true, appropriate SELECT policies, read allowed and writes denied for both client roles.

## 7. Test the backend in Postman before Expo

Create a GET request with No Auth. In a Postman environment store SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY. Set header apikey to {{SUPABASE_PUBLISHABLE_KEY}}. Content-Type application/json is optional for GET. Modern publishable keys go in apikey, not as a Bearer user token.

| Request URL suffix | Purpose |
|---|---|
| /rest/v1/category?select=* | All visible categories |
| /rest/v1/products?select=* | All visible products |
| /rest/v1/products?select=*&category_id=eq.2 | Products of category ID 2 (substitute actual ID) |
| /rest/v1/products?select=*&price=lt.50 | Products below ₹50 |
| /rest/v1/products?select=*&order=price.asc | Sort by price |
| /rest/v1/products?select=*&name=ilike.*milk* | Search |

Prefix each with {{SUPABASE_URL}}. Expected HTTP 200 and JSON array. eq means equals; lt means less than; gt means greater than; limit restricts result size. Test a no-op PATCH with the guest key on your own development project and expect permission denied; do not use a privileged key to prove client permissions. If using is_available, temporarily disable a product in Table Editor, verify it disappears from public GET, and restore it.

## 8. Connect React Native to Supabase

~~~bash
git pull origin main
npm install
# For a fresh Expo project without the dependency:
npm install @supabase/supabase-js
~~~

The classroom repository already declares the dependency. Create .env at project root using .env.example:

~~~env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=your_publishable_key
~~~

Expo inlines EXPO_PUBLIC variables into the client bundle; they are not secrets. .env is ignored by Git; never commit private credentials. Restart Metro using npx expo start -c after configuration changes.

Complete current utils/supabase.ts:

~~~tsx
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// Screens display a configuration error if the environment variables are missing.
export const supabase = url && key ? createClient(url, key) : null;
~~~

createClient constructs the SDK client. Missing variables produce null, and screens display a configuration error rather than silently falling back to dummy data.

## 9. Separate types from data

Remove historical src/data/categories.ts and products.ts after updating imports. Type definitions do not fetch data. The app converts fetched IDs to strings to align with Expo Router params and converts numeric price to a number.

### src/types/category.ts

~~~ts
export type Category = {
  id: string;
  name: string;
  image: string;
};
~~~

### src/types/product.ts

~~~ts
export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string;
  quantity: string;
  price: number;
};
~~~

Note the database column category_id replaces Week 2's categoryId. TypeScript types are not runtime validation. The existing CartItem type is a future scaffold only; no cart implementation is part of this milestone.

## 10. Fetch categories on HomeScreen

Import supabase and Category type. Initialize categoryList to [], loading to true and error to ''. useEffect runs on mount with an empty dependency array. The SDK returns data and error; map normalizes IDs. The active flag prevents state updates from a completed request after cleanup. A null client shows a configuration error. CategoryCard still receives the category and navigation callback.

~~~tsx
supabase.from('category').select('id,name,image')
~~~

The search input remains a UI preview; it does not query the backend yet. Navigation remains router.push with pathname /category/[id] and the selected ID.

## 11. Fetch products for the selected category

Read id with useLocalSearchParams. When id changes, reset old data and load both category details and matching products.

~~~tsx
const [categoryResult, productResult] = await Promise.all([
  supabase.from('category').select('id,name,image').eq('id', id).maybeSingle(),
  supabase.from('products').select('id,name,image,category_id,quantity,price').eq('category_id', id),
]);
~~~

Promise.all waits for independent requests concurrently; maybeSingle expects zero or one row. eq filters server-side, unlike Week 2's local filter. Handle category and product errors separately. Distinguish loading, error, invalid category and empty product list. The actual screen guards the nullable client before making these calls.

## 12. Product images and odd-count grid

Image source={{ uri: product.image }} reads the URL from the database. A placehold.co URL generates a text placeholder, not a real product photograph. Default SVG placeholders may fail with native Image; explicit /png works for raster placeholders. Open URLs directly in a browser, confirm HTTPS and image content, then update the database. Third-party images can fail or change; owned storage is a future topic.

FlatList numColumns={2} creates rows. A single flex:1 card in the final row may stretch across the entire width. Fix the layout rather than inserting a fake database product:

~~~tsx
const gridItems: { key: string; product: Product | null }[] =
  categoryProducts.map(product => ({ key: `product-${product.id}`, product }));

if (gridItems.length % 2 !== 0) {
  gridItems.push({ key: 'empty-column', product: null });
}
~~~

Render a wrapper for every cell, but a ProductCard only if item.product exists. Both wrappers have flex:1 and minWidth:0. Count actual categoryProducts, not gridItems. Empty lists remain empty. The ADD button still shows a placeholder alert.

## 13. Complete current application files

These snapshots come from the classroom repository at this milestone. Use them after completing the preceding stages.

### Home — src/app/(tabs)/index.tsx

~~~tsx
import React, { useEffect, useState } from 'react';

import {
  View,
  Text as RNText,
  TextInput,
  StyleSheet,
  Pressable,
  Keyboard,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { supabase } from '../../../utils/supabase';
import CategoryCard from '@/components/CategoryCard';
import type { Category } from '@/types/category';

export default function HomeScreen() {
  const router = useRouter();
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!supabase) {
      setError('Supabase is not configured. Check your .env file.');
      setLoading(false);
      return;
    }
    let active = true;
    supabase.from('category').select('id,name,image').then(({ data, error }) => {
      if (!active) return;
      if (error) setError(error.message);
      else setCategoryList((data ?? []).map(item => ({ ...item, id: String(item.id) })));
      setLoading(false);
    });
    return () => { active = false; };
  }, []);
  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  // Clear search input
  const clearSearch = () => {
    setSearchQuery('');
  };

  // Navigate to the category screen with its dynamic ID.
  const handleCategoryPress = (category: Category) => {
    router.push({
      pathname: '/category/[id]',
      params: { id: category.id },
    });
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* DELIVERY HEADER */}
      <View style={styles.header}>

        <View style={styles.topRow}>
          <View style={styles.brandContainer}>
            <RNText style={styles.brand}>
              QUICKKART
            </RNText>

            <RNText style={styles.deliveryTime}>
              Delivery in 10 minutes
            </RNText>
          </View>

          <View style={styles.profileIcon}>
            <RNText style={styles.profileEmoji}>
              👤
            </RNText>
          </View>
        </View>

        <View style={styles.locationRow}>
          <RNText style={styles.locationIcon}>
            📍
          </RNText>

          <View style={styles.locationDetails}>
            <RNText style={styles.locationTitle}>
              Home ▼
            </RNText>

            <RNText style={styles.address}>
              Electronic City, Bengaluru
            </RNText>
          </View>
        </View>
      </View>

      {/* SEARCH SECTION */}
      <View style={styles.searchSection}>
        <View style={styles.searchContainer}>

          <RNText style={styles.searchIcon}>
            🔍
          </RNText>

          <TextInput
            style={styles.searchInput}
            placeholder="Search for milk, bread, fruits..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            accessibilityLabel="Search products"
            onSubmitEditing={() => Keyboard.dismiss()}
          />

          {searchQuery.length > 0 && (
            <Pressable
              onPress={clearSearch}
              style={styles.clearButton}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <RNText style={styles.clearText}>
                ✕
              </RNText>
            </Pressable>
          )}
        </View>

        {searchQuery.trim().length > 0 && (
          <RNText style={styles.searchPreview}>
            Searching for: {searchQuery}
          </RNText>
        )}
      </View>

      {/* SCROLLABLE MAIN CONTENT */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        {/* CATEGORY SECTION */}
        <View style={styles.categorySection}>

          <RNText style={styles.sectionTitle}>
            Shop by Category
          </RNText>

          {loading && <RNText>Loading categories...</RNText>}
          {!!error && <RNText>{error}</RNText>}
          {!loading && !error && categoryList.length === 0 && <RNText>No categories available.</RNText>}
          <View style={styles.categoryGrid}>
            {categoryList.map((category) => (
              <View
                key={category.id}
                style={styles.categoryWrapper}
              >
                <CategoryCard
                  category={category}
                  onPress={handleCategoryPress}
                />
              </View>
            ))}
          </View>

        </View>

      </ScrollView>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  // DELIVERY HEADER
  header: {
    backgroundColor: '#FACC15',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  brandContainer: {
    flex: 1,
  },

  brand: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#18181B',
  },

  deliveryTime: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#18181B',
    marginTop: 4,
  },

  profileIcon: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },

  profileEmoji: {
    fontSize: 24,
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
  },

  locationIcon: {
    fontSize: 22,
    marginRight: 8,
  },

  locationDetails: {
    flex: 1,
  },

  locationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#18181B',
  },

  address: {
    fontSize: 13,
    color: '#3F3F46',
    marginTop: 2,
  },

  // SEARCH SECTION
  searchSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 52,
  },

  searchIcon: {
    fontSize: 19,
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#18181B',
    paddingVertical: 0,
  },

  clearButton: {
    padding: 8,
    marginLeft: 4,
  },

  clearText: {
    fontSize: 16,
    color: '#6B7280',
  },

  searchPreview: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 12,
  },

  // SCROLL VIEW
  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingBottom: 30,
  },

  // CATEGORY SECTION
  categorySection: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },

  sectionTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#18181B',
    marginBottom: 18,
  },

  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 20,
  },

  categoryWrapper: {
    width: '33.3333%',
    paddingHorizontal: 6,
  },
});
~~~

### Category — src/app/category/[id].tsx

~~~tsx
import { useEffect, useState } from 'react';
import { supabase } from '../../../utils/supabase';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [category, setCategory] = useState<Category | undefined>();
  const [categoryProducts, setCategoryProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setCategory(undefined);
    setCategoryProducts([]);
    async function load() {
      if (!supabase) {
        setError('Supabase is not configured. Check your .env file.');
        setLoading(false);
        return;
      }
      const [categoryResult, productResult] = await Promise.all([
        supabase.from('category').select('id,name,image').eq('id', id).maybeSingle(),
        supabase.from('products').select('id,name,image,category_id,quantity,price').eq('category_id', id),
      ]);
      if (!active) return;
      if (categoryResult.error) setError(`Category: ${categoryResult.error.message}`);
      else if (productResult.error) setError(`Products: ${productResult.error.message}`);
      else {
        const row = categoryResult.data;
        setCategory(row ? { ...row, id: String(row.id) } : undefined);
        setCategoryProducts((productResult.data ?? []).map(item => ({
          ...item, id: String(item.id), category_id: String(item.category_id), price: Number(item.price),
        })));
      }
      setLoading(false);
    }
    void load();
    return () => { active = false; };
  }, [id]);

  // Pad only the UI list, never the actual products from Supabase.
  const gridItems: { key: string; product: Product | null }[] =
    categoryProducts.map(product => ({ key: `product-${product.id}`, product }));

  if (gridItems.length % 2 !== 0) {
    gridItems.push({ key: 'empty-column', product: null });
  }

  const handleAdd = (product: Product) => {
    Alert.alert('Coming soon', `Cart functionality for ${product.name} is coming next!`);
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {loading ? <Text style={styles.emptyText}>Loading products...</Text> : error ? <Text style={styles.emptyText}>{error}</Text> : category ? (
        <FlatList
          data={gridItems}
          keyExtractor={(item) => item.key}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.header}>
              <Text style={styles.heading}>{category.name}</Text>
              <Text style={styles.description}>
                {categoryProducts.length} products available
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.productWrapper}>
              {item.product && (
                <ProductCard product={item.product} onAdd={handleAdd} />
              )}
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              No products available in this category yet.
            </Text>
          }
        />
      ) : (
        <View style={styles.notFound}>
          <Text style={styles.heading}>Category not found</Text>
          <Text style={styles.description}>
            No category exists with ID: {id ?? 'unknown'}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 24,
  },
  header: {
    marginBottom: 20,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#18181B',
  },
  description: {
    marginTop: 6,
    fontSize: 14,
    color: '#6B7280',
  },
  row: {
    gap: 12,
    marginBottom: 12,
  },
  productWrapper: {
    flex: 1,
    minWidth: 0,
  },
  emptyText: {
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 40,
    fontSize: 15,
  },
  notFound: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
});
~~~

### ProductCard — src/components/ProductCard.tsx

~~~tsx
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
  onAdd: (product: Product) => void;
};

export default function ProductCard({ product, onAdd }: ProductCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: product.image }}
          style={styles.image}
          resizeMode="cover"
          accessibilityLabel={product.name}
        />
      </View>

      <Text style={styles.name} numberOfLines={2}>
        {product.name}
      </Text>

      <Text style={styles.quantity}>{product.quantity}</Text>

      <View style={styles.bottomRow}>
        <Text style={styles.price}>₹{product.price}</Text>

        <Pressable
          style={styles.addButton}
          onPress={() => onAdd(product)}
          accessibilityRole="button"
          accessibilityLabel={`Add ${product.name} to cart`}
        >
          <Text style={styles.addButtonText}>ADD</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    overflow: 'hidden',
    marginBottom: 10,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: '#18181B',
    minHeight: 40,
  },
  quantity: {
    fontSize: 12,
    color: '#71717A',
    marginTop: 4,
    marginBottom: 12,
  },
  bottomRow: {
    marginTop: 'auto',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
    color: '#18181B',
  },
  addButton: {
    borderWidth: 1,
    borderColor: '#16A34A',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  addButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#16A34A',
  },
});
~~~

## 14. Troubleshooting

| Symptom | Check |
|---|---|
| Supabase is not configured | .env root location, exact EXPO_PUBLIC names, restart Expo |
| Data API inaccessible | API enabled, public schema, exposed tables, grants |
| No RLS policies | Create appropriate SELECT policies |
| GET returns [] | Correct project, records, RLS condition, matching category IDs |
| 401 / 403 | Key and role permissions |
| 404 / relation not found | Exact singular category table name, products, schema exposure |
| Invalid column | category_id spelling and database schema |
| FK violation | Referenced category exists |
| Blank images | HTTPS URL, actual raster image, network, image dimensions |
| Last card too large | Invisible layout cell and equal flex wrappers |
| Old content | git pull, correct repo, npx expo start -c |

## 15. Practice questions

1. Why move catalogue data from local arrays to a database?
2. What is BaaS? How does Supabase differ from PostgreSQL?
3. Why are category and products separate tables?
4. What is the difference between primary key, foreign key and identity?
5. How do GRANT and RLS differ?
6. Why can a publishable key be included in a mobile bundle?
7. Why should a secret key never be used in Expo?
8. Why test the API in Postman first?
9. How do eq and maybeSingle work?
10. Why use Promise.all and effect cleanup?
11. Why normalize IDs and prices?
12. Why is the invisible grid cell not a database product?

## 16. Week 3 milestone checklist

- [ ] Supabase project and catalogue tables created.
- [ ] Six categories and sample products seeded with valid category references.
- [ ] Data API exposure, SELECT grants and RLS verified.
- [ ] Postman reads work and guest writes are denied.
- [ ] Local .env configured without committing credentials.
- [ ] Home displays categories from Supabase.
- [ ] Every category loads only its products.
- [ ] Loading, empty, invalid ID and error states are distinguishable.
- [ ] Odd product counts preserve equal card widths.
- [ ] Product photos display where URLs are valid.
- [ ] ADD still shows a placeholder alert.
- [ ] Run npx tsc --noEmit and test on Expo.

**Stop here.** Context API, working shopping cart, persistence, authentication, storage and payments are not part of the current classroom code.

## Further reading

- https://supabase.com/docs/guides/getting-started
- https://supabase.com/docs/guides/getting-started/api-keys
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/api/securing-your-api
- https://supabase.com/docs/guides/api
- https://docs.expo.dev/guides/environment-variables/
- https://reactnative.dev/docs/flatlist
- https://reactnative.dev/docs/image

The SQL is a reproducible teaching example adapted to the actual classroom table naming, not a live database export. Dashboard labels and third-party image availability may vary.
