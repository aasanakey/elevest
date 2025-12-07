import { Budget, Category, Investment, Transaction, User } from '@/types';
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    query,
    updateDoc,
    where
} from '@react-native-firebase/firestore';
import { firebaseFirestore } from './firebase';

// Users collection
const usersCollectionRef = collection(firebaseFirestore, 'users');

export const createUser = async (user: User) => {
    const docRef = await addDoc(usersCollectionRef, user);
    return docRef.id;
};

export const getUser = async (id: string) => {
    const userDoc = doc(firebaseFirestore, 'users', id);
    const userSnapshot = await getDoc(userDoc);
    return userSnapshot.data();
};

export const updateUser = async (id: string, user: User) => {
    const userDoc = doc(firebaseFirestore, 'users', id);
    await updateDoc(userDoc, user);
};

export const deleteUser = async (id: string) => {
    const userDoc = doc(firebaseFirestore, 'users', id);
    await deleteDoc(userDoc);
};

// Transactions collection
const transactionsCollectionRef = collection(firebaseFirestore, 'transactions');

export const createTransaction = async (transaction: Transaction) => {
    const docRef = await addDoc(transactionsCollectionRef, transaction);
    return docRef.id;
};

export const getTransaction = async (id: string) => {
    const transactionDoc = doc(firebaseFirestore, 'transactions', id);
    const transactionSnapshot = await getDoc(transactionDoc);
    return transactionSnapshot.data();
};

export const updateTransaction = async (id: string, transaction: Transaction) => {
    const transactionDoc = doc(firebaseFirestore, 'transactions', id);
    await updateDoc(transactionDoc, transaction);
};

export const deleteTransaction = async (id: string) => {
    const transactionDoc = doc(firebaseFirestore, 'transactions', id);
    await deleteDoc(transactionDoc);
};

export const getTransactions = async (userId: string, type: 'debit' | 'credit') => {
    const transactionsQuery = query(
        transactionsCollectionRef,
        where('userId', '==', userId),
        where('type', '==', type)
    );
    const transactionsSnapshot = await getDocs(transactionsQuery);
    return transactionsSnapshot.docs.map((doc: any) => ({
        id: doc.id,
        ...doc.data()
    })) as Transaction[];
};

// Categories collection
const categoriesCollectionRef = collection(firebaseFirestore, 'categories');

export const createCategory = async (category: Category) => {
    const docRef = await addDoc(categoriesCollectionRef, category);
    return docRef.id;
};

export const getCategory = async (id: string) => {
    const categoryDoc = doc(firebaseFirestore, 'categories', id);
    const categorySnapshot = await getDoc(categoryDoc);
    return categorySnapshot.data();
};

export const updateCategory = async (id: string, category: Category) => {
    const categoryDoc = doc(firebaseFirestore, 'categories', id);
    await updateDoc(categoryDoc, category);
};

export const deleteCategory = async (id: string) => {
    const categoryDoc = doc(firebaseFirestore, 'categories', id);
    await deleteDoc(categoryDoc);
};

export const getCategories = async (): Promise<Category[]> => {
    const categoriesSnapshot = await getDocs(categoriesCollectionRef);
    return categoriesSnapshot.docs.map((doc: any) => ({
        id: doc.id,
        ...doc.data()
    })) as Category[];
};

// Budgets collection
const budgetsCollectionRef = collection(firebaseFirestore, 'budgets');

export const createBudget = async (budget: Budget) => {
    const docRef = await addDoc(budgetsCollectionRef, budget);
    return docRef.id;
};

export const updateBudget = async (id: string, budget: Budget) => {
    const budgetDoc = doc(firebaseFirestore, 'budgets', id);
    await updateDoc(budgetDoc, budget);
};

export const deleteBudget = async (id: string) => {
    const budgetDoc = doc(firebaseFirestore, 'budgets', id);
    await deleteDoc(budgetDoc);
};

export const getBudgets = async (userId: string) => {
    const budgetsQuery = query(
        budgetsCollectionRef,
        where('userId', '==', userId)
    );
    const budgetsSnapshot = await getDocs(budgetsQuery);
    return budgetsSnapshot.docs.map((doc: any) => ({id: doc.id, ...doc.data()})) as Budget[];
};

// Investments collection
const investmentsCollectionRef = collection(firebaseFirestore, 'investments');

export const createInvestment = async (investment: Investment) => {
    const docRef = await addDoc(investmentsCollectionRef, investment);
    return docRef.id;
};

export const updateInvestment = async (id: string, investment: Investment) => {
    const investmentDoc = doc(firebaseFirestore, 'investments', id);
    await updateDoc(investmentDoc, investment);
};

export const getInvestments = async (userId: string) => {
    const investmentsQuery = query(
        investmentsCollectionRef,
        where('userId', '==', userId)
    );
    const investmentsSnapshot = await getDocs(investmentsQuery);
    return investmentsSnapshot.docs.map((doc: any) => ({id: doc.id, ...doc.data()})) as Investment[];
};

export const deleteInvestment = async (id: string) => {
    const investmentDoc = doc(firebaseFirestore, 'investments', id);
    await deleteDoc(investmentDoc);
};