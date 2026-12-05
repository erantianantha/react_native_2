// Shape used by the app: ids are strings (route params), price is a number.
export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string;
  quantity: string; // pack size shown to students, e.g. "Pack of 5"
  price: number; // rupees; the ₹ symbol is added in the UI
};

// Shape of a row returned by Supabase. Postgres numeric can arrive as a number
// or a string depending on the client, so price accepts both.
export type ProductRow = {
  id: number;
  name: string;
  image: string;
  category_id: number;
  quantity: string;
  price: number | string;
};

// Normalise a database row: numeric ids -> strings, price -> number.
export function toProduct(row: ProductRow): Product {
  return {
    id: String(row.id),
    name: row.name,
    image: row.image,
    category_id: String(row.category_id),
    quantity: row.quantity,
    price: Number(row.price),
  };
}
