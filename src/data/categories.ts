import type { Category } from '@/types/category';

// TEMPORARY (Assignment 9 checkpoint): Home now loads categories from Supabase.
// Only the category detail screen still uses these local records, until A10.
// ids are aligned with the ids Supabase generates when database/seed.sql runs
// first on a fresh project (1-6). Check yours with: select id, name from category order by id;
export const categories: Category[] = [
  {
    id: '1',
    name: 'Stationery',
    image: 'https://placehold.co/400x300/0F4C5C/FBF7F0/png?text=Stationery',
  },
  {
    id: '2',
    name: 'Snacks & Chai',
    image: 'https://placehold.co/400x300/F2A541/1B1B1B/png?text=Snacks',
  },
  {
    id: '3',
    name: 'Study Gear',
    image: 'https://placehold.co/400x300/3D5A80/FBF7F0/png?text=Study+Gear',
  },
  {
    id: '4',
    name: 'Bottles & Flasks',
    image: 'https://placehold.co/400x300/2A9D8F/FBF7F0/png?text=Bottles',
  },
  {
    id: '5',
    name: 'Hostel Room Essentials',
    image: 'https://placehold.co/400x300/9C6644/FBF7F0/png?text=Room+Essentials',
  },
  {
    // A real category with no products yet: shows the FlatList empty state.
    id: '6',
    name: 'Lab & Safety Gear',
    image: 'https://placehold.co/400x300/6D597A/FBF7F0/png?text=Lab+Gear',
  },
];
