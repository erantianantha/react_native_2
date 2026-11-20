# CampusStore (campusstore-mobile)

A campus-essentials **browsing** app built with Expo, React Native and Expo Router (TypeScript).
Students can explore stationery, snacks, study gear, bottles and room essentials.
This is a browsing interface only — there is no cart, checkout or backend.

## Run it

```bash
npm install
npx expo start      # then press i (iOS simulator), a (Android emulator), w (web), or scan the QR code with Expo Go
```

## Milestones

| Tag | What it adds |
| --- | --- |
| `assignment-1` | Static Home shell: header, location row, search input, "Shop by Category" section |
| `assignment-2` | Controlled search with clear button and "Searching for" preview; typed `categories` data; reusable `CategoryCard` grid (flexWrap, 2 columns) with tap alerts |
| `assignment-3` | Root `Stack` + `(tabs)` native tab layout (Home, Explore); dynamic `category/[id]` route via `router.push`, `useLocalSearchParams`, `categories.find`; "Category not found" fallback |
| `assignment-4` | Typed `products` data linked by `categoryId`; reusable `ProductCard` (image, 2-line name, pack size, ₹ price, ADD); category screen filters products and renders them with ScrollView + map; ADD shows a product-specific "cart coming soon" alert |
