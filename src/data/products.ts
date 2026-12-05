// TEMPORARY local products (Assignment 9 checkpoint) — replaced by Supabase in A10.
export type Product = {
  id: string;
  categoryId: string; // must match a Category.id in categories.ts
  name: string;
  price: number; // stored as a number; the ₹ symbol is added in the UI
  quantity: string; // pack size shown to the student, e.g. "Pack of 5"
  image: string;
};

export const products: Product[] = [
  {
    id: 'p1',
    categoryId: '1',
    name: 'Spiral A5 Ruled Notebook (200 pages)',
    price: 85,
    quantity: '1 notebook',
    image: 'https://placehold.co/400x400/0F4C5C/FBF7F0/png?text=Notebook',
  },
  {
    id: 'p2',
    categoryId: '1',
    name: 'Fluorescent Highlighters',
    price: 120,
    quantity: 'Pack of 5',
    image: 'https://placehold.co/400x400/0F4C5C/FBF7F0/png?text=Highlighters',
  },
  {
    id: 'p3',
    categoryId: '1',
    name: 'Gel Pens — Blue & Black',
    price: 60,
    quantity: 'Pack of 4',
    image: 'https://placehold.co/400x400/0F4C5C/FBF7F0/png?text=Gel+Pens',
  },
  {
    id: 'p4',
    categoryId: '2',
    name: 'Masala Peanut Chikki',
    price: 30,
    quantity: '100 g',
    image: 'https://placehold.co/400x400/F2A541/1B1B1B/png?text=Chikki',
  },
  {
    id: 'p5',
    categoryId: '2',
    name: 'Instant Cup Noodles',
    price: 45,
    quantity: '70 g cup',
    image: 'https://placehold.co/400x400/F2A541/1B1B1B/png?text=Noodles',
  },
  {
    id: 'p6',
    categoryId: '2',
    name: 'Roasted Makhana — Peri Peri',
    price: 99,
    quantity: '80 g',
    image: 'https://placehold.co/400x400/F2A541/1B1B1B/png?text=Makhana',
  },
  {
    id: 'p7',
    categoryId: '3',
    name: 'Scientific Calculator (Exam Approved)',
    price: 749,
    quantity: '1 unit',
    image: 'https://placehold.co/400x400/3D5A80/FBF7F0/png?text=Calculator',
  },
  {
    id: 'p8',
    categoryId: '3',
    name: 'Clip Desk Lamp with USB Charging',
    price: 549,
    quantity: '1 lamp',
    image: 'https://placehold.co/400x400/3D5A80/FBF7F0/png?text=Desk+Lamp',
  },
  {
    id: 'p9',
    categoryId: '3',
    name: 'Engineering Drawing Kit',
    price: 299,
    quantity: 'Set of 7',
    image: 'https://placehold.co/400x400/3D5A80/FBF7F0/png?text=Drawing+Kit',
  },
  {
    id: 'p10',
    categoryId: '4',
    name: 'Steel Insulated Bottle',
    price: 399,
    quantity: '750 ml',
    image: 'https://placehold.co/400x400/2A9D8F/FBF7F0/png?text=Steel+Bottle',
  },
  {
    id: 'p11',
    categoryId: '4',
    name: 'Leak-proof Chai Flask',
    price: 349,
    quantity: '350 ml',
    image: 'https://placehold.co/400x400/2A9D8F/FBF7F0/png?text=Chai+Flask',
  },
  {
    id: 'p12',
    categoryId: '5',
    name: 'Foldable Laundry Basket',
    price: 249,
    quantity: '40 L',
    image: 'https://placehold.co/400x400/9C6644/FBF7F0/png?text=Laundry',
  },
  {
    id: 'p13',
    categoryId: '5',
    name: '5-Socket Extension Board',
    price: 399,
    quantity: '1.5 m cord',
    image: 'https://placehold.co/400x400/9C6644/FBF7F0/png?text=Extension',
  },
  {
    id: 'p14',
    categoryId: '5',
    name: 'Cork Pin-up Board',
    price: 199,
    quantity: '45 × 30 cm',
    image: 'https://placehold.co/400x400/9C6644/FBF7F0/png?text=Cork+Board',
  },
];
