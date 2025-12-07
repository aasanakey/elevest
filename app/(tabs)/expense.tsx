import { ExpenseForm } from '@/components/form/expense';
import { BottomSheetModal } from '@/components/ui/dailog-modal';
import { ExpenseItemCard } from '@/components/ui/home-cards';
import { invalidateCache, useGetData } from '@/hooks/use-data';
import { useAuthStore } from '@/store';
import { Expense, Transaction } from '@/types';
import { createTransaction, deleteTransaction, getTransactions, updateTransaction } from '@/util/firestore';
import { MaterialIcons } from "@expo/vector-icons";
import { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, ListRenderItemInfo, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ExpenseScreen() {
    const { user } = useAuthStore();
    const [showForm, setShowForm] = useState(false);
    const [expense, setExpense] = useState<Transaction | undefined>();

    // Use cache key and enabled prop
    const cacheKey = user?.id ? `transactions-${user.id}-debit` : undefined;

    const { data: transactions, isLoading, refetch: refetchTransactions } = useGetData(
        () => getTransactions(user?.id as string, 'debit'),
        {
            enabled: !!user?.id, // Only fetch when user is available
            cacheKey: cacheKey, // Cache key for this query
        }
    );

    // Use transactions directly instead of separate state
    const expenses = transactions as Expense[] | undefined;

    const onEditPress = (item: any) => {
        setExpense(item);
        setShowForm(true);
    };

    const onDeletePress = (item: any) => {
        Alert.alert('Delete Expense', 'Are you sure you want to delete this expense?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                onPress: async () => {
                    await deleteTransaction(item.id);
                    // Invalidate cache and refetch
                    if (cacheKey) {
                        invalidateCache(cacheKey);
                    }
                    await refetchTransactions();
                }
            }
        ]);
    };

    const onAddExpense = async (data: any) => {
        try {
            const payload = {
                amount: data.amount,
                category: data.category,
                date: data.date,
                notes: data.notes,
                type: 'debit',
                userId: user?.id as string,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            } as Transaction;

            await createTransaction(payload);
            // Invalidate cache and refetch
            if (cacheKey) {
                invalidateCache(cacheKey);
            }
            await refetchTransactions();
            Alert.alert("Success", "Expense saved successfully");
            setShowForm(false);
            setExpense(undefined);
        } catch (error) {
            console.error("Add expense error:", error);
        }
    };
    const onEditExpense = async (data: any) => {
        try {
            await updateTransaction(expense?.id as string, {
                amount: data?.amount || expense?.amount,
                category: data?.category || expense?.category,
                date: data?.date || expense?.date,
                notes: data?.notes || expense?.notes,
                type: data?.type || expense?.type,
                userId: data?.userId || expense?.userId,
                createdAt: data?.createdAt || expense?.createdAt,
                updatedAt: new Date(Date.now()).toISOString(),
            } as Transaction);
            if (cacheKey) {
                invalidateCache(cacheKey);
            }
            await refetchTransactions();
            Alert.alert("Success", "Expense updated successfully");
            setShowForm(false);
            setExpense(undefined);
        } catch (error) {
            console.error("Edit expense error:", error);
        }
    };

    return (
        <SafeAreaView edges={['top']} style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.text}>Expense Tracker</Text>
                <TouchableOpacity style={styles.addButton}
                    onPress={() => { setShowForm(true); }}
                >
                    <MaterialIcons name="add" size={24} color="white" />
                </TouchableOpacity>
            </View>
            {isLoading ? <ActivityIndicator size="large" color="black" /> :
                <FlatList
                    data={expenses}
                    renderItem={({ item, index }: ListRenderItemInfo<Expense>) => {
                        return (
                            <ExpenseItemCard
                                expense={item} key={index}
                                onEdit={onEditPress}
                                onDelete={onDeletePress}
                            />
                        )
                    }}
                    keyExtractor={item => item.id as string}
                    showsVerticalScrollIndicator={false}
                    style={styles.expenseList}
                    contentContainerStyle={styles.flatListContent}
                    ListEmptyComponent={<View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No expenses found</Text>
                    </View>}
                />}
            <BottomSheetModal
                visible={showForm}
                title={expense ? "Edit Expense" : "Add Expense"}
                onClose={() => {
                    setShowForm(false)
                    setExpense(undefined)
                }}
                height="80%"
            >
                <ScrollView showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.sheetScrollViewContent}>
                    <ExpenseForm expense={expense} onSubmit={expense ? onEditExpense : onAddExpense} />
                </ScrollView>
            </BottomSheetModal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        height: '100%',
        paddingRight: 16,
        paddingLeft: 16,
    },
    flatListContent: {
        // flex: 1,
        gap: 16,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: 'black',
        textAlign: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    text: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'black',
    },
    addButton: {
        width: 60,
        backgroundColor: 'black',
        borderRadius: 51,
        padding: 10,
        justifyContent: "center",
        alignItems: "center",
    },
    sheetScrollViewContent: {
        paddingTop: 8,
        paddingBottom: 16,
    },
    expenseList: {
        marginTop: 10,
        marginBottom: 8,
        gap: 16,
    },
    expenseListContainer: {
        backgroundColor: 'white',
        borderRadius: 16,
    },
});