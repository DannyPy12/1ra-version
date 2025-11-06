// src/types/index.ts
export interface Ingredient {
  id: string;
  name: string;
  category: 'meat' | 'cheese' | 'vegetable' | 'dough' | 'sauce' | 'premium';
  price: number;
  image?: string;
  available: boolean;
}

export interface Pizza {
  id: string;
  name: string;
  ingredients: Ingredient[];
  size: 'small' | 'medium' | 'large';
  price: number;
}

export interface Order {
  id: string;
  userId: string;
  pizzas: Pizza[];
  total: number;
  status: 'received' | 'preparing' | 'ready' | 'delivered';
  createdAt: Date;
}