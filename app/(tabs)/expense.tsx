import { ExpenseForm } from '@/components/form/expense';
import { BottomSheetModal } from '@/components/ui/dailog-modal';
import { ExpenseItemCard } from '@/components/ui/home-cards';
import { Expense } from '@/types';
import { MaterialIcons } from "@expo/vector-icons";
import { useState } from 'react';
import { Alert, FlatList, ListRenderItemInfo, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ExpenseScreen() {
    const [showForm, setShowForm] = useState(false);
    const [expense, setExpense] = useState<Expense | undefined>();
    const [expenses, setExpenses] = useState<Expense[]>([
        {
            id: 1,
            date: '2025-11-10',
            category: 'Food',
            notes: 'Grocery shopping',
            amount: 45.50,
        },
        {
            id: 2,
            date: '2025-11-11',
            category: 'Transport',
            notes: 'Gas',
            amount: 25.00,
        },
        {
            id: 3,
            date: '2025-11-12',
            category: 'Entertainment',
            notes: 'Movie and dinner',
            amount: 60.00,
        },

        {
            id: 4,
            date: '2025-11-10',
            category: 'Food',
            notes: 'Grocery shopping',
            amount: 45.50,
        },
        {
            id: 5,
            date: '2025-11-11',
            category: 'Transport',
            notes: 'Gas',
            amount: 25.00,
        },
        {
            id: 6,
            date: '2025-11-12',
            category: 'Entertainment',
            notes: 'Movie and dinner',
            amount: 60.00,
        },
        {
            id: 7,
            date: '2025-11-10',
            category: 'Food',
            notes: 'Grocery shopping',
            amount: 45.50,
        },
        {
            id: 8,
            date: '2025-11-11',
            category: 'Transport',
            notes: 'Gas',
            amount: 25.00,
        },

        {
            id: 9,
            date: '2025-11-10',
            category: 'Food',
            notes: 'Grocery shopping',
            amount: 45.50,
        },
        {
            id: 10,
            date: '2025-11-11',
            category: 'Transport',
            notes: 'Gas',
            amount: 25.00,
        },


        {
            id: 11,
            date: '2025-11-10',
            category: 'Food',
            notes: 'Grocery shopping',
            amount: 45.50,
        },
        {
            id: 12,
            date: '2025-11-11',
            category: 'Transport',
            notes: 'Gas',
            amount: 25.00,
        },

        {
            id: 13,
            date: '2025-11-10',
            category: 'Food',
            notes: 'Grocery shopping',
            amount: 45.50,
        },
        {
            id: 14,
            date: '2025-11-11',
            category: 'Transport',
            notes: 'Gas',
            amount: 25.00,
        },

        {
            id: 15,
            date: '2025-11-10',
            category: 'Food',
            notes: 'Grocery shopping',
            amount: 45.50,
        },
        {
            id: 16,
            date: '2025-11-11',
            category: 'Transport',
            notes: 'Gas',
            amount: 25.00,
        },
    ]);

    const onEditPress = (item: any) => {
        setExpense(item);
        setShowForm(true);
    }
    const onDeletePress = (item: any) => {
        Alert.alert('Delete Expense', 'Are you sure you want to delete this expense?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete', onPress: () => {
                    setExpenses(expenses.filter(expense => expense.id !== item.id));
                }
            }
        ]);
    }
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
                keyExtractor={item => item.id.toString()}
                showsVerticalScrollIndicator={false}
                style={styles.expenseList}
                contentContainerStyle={styles.flatListContent}
                ListEmptyComponent={<Text style={styles.emptyText}>No expenses found</Text>}
            />
            <BottomSheetModal
                visible={showForm}
                title={expense ? "Edit Expense" : "Add Expense"}
                onClose={() => {
                    setShowForm(false)
                    setExpense(undefined)
                }}
                height="70%"
            >
                <ScrollView showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.sheetScrollViewContent}>
                    <ExpenseForm expense={expense} />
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