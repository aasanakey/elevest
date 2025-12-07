export type User = {
    id: string;
    name: string;
    email: string;
  };

export type Budget = {
    id: string;
    category: string;
    limit: number;
    spent: number;
    period: 'daily' | 'weekly' | 'monthly' | 'yearly';
};

export type Expense = {
    id?: string;
    amount: number;
    category: string;
    date: string;
    notes: string;
};

// export interface Expense {
//     id: string;
//     category: string;
//     amount: number;
//     description: string;
//     date: string;
//   }
  

  
  export type Investment = {
    id: string;
    name: string;
    type: string;
    amount: number;
    currentValue: number;
    purchaseDate: string;
  }

  export type Transaction = Expense & {
    type: 'debit' | 'credit';
    userId: string;
    createdAt: string;
    updatedAt: string;
  };

  export type Category = {
    id: string;
    name: string;
    parentId: string | null;
  };