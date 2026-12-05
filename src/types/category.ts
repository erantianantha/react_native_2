// Shape used by the app. id is a string because route params are strings.
export type Category = {
  id: string;
  name: string;
  image: string;
};

// Shape of a row returned by Supabase (Postgres bigint identity -> number in JSON).
export type CategoryRow = {
  id: number;
  name: string;
  image: string;
};

// Normalise a database row: numeric id -> string, so it can be used in /category/[id].
export function toCategory(row: CategoryRow): Category {
  return {
    id: String(row.id),
    name: row.name,
    image: row.image,
  };
}
