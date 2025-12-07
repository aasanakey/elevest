import { BudgetForm } from "@/components/form/expense";
import { BottomSheetModal } from "@/components/ui/dailog-modal";
import { BudgetItemCard } from "@/components/ui/home-cards";
import { invalidateCache, useGetData } from "@/hooks/use-data";
import { useAuthStore } from "@/store";
import { Budget } from "@/types";
import { createBudget, deleteBudget, getBudgets, updateBudget } from "@/util/firestore";
import { MaterialIcons } from "@expo/vector-icons";
import { useState } from "react";
import { ActivityIndicator, Alert, FlatList, ListRenderItemInfo, ScrollView, StyleSheet, Text, TouchableOpacity, useColorScheme, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function BudgetScreen() {
    const colorScheme = useColorScheme();
    const { user } = useAuthStore();
    const [showForm, setShowForm] = useState(false);
    const [budget, setBudget] = useState<any>();
    // const [budgets, setBudgets] = useState<any[]>([
    //     {
    //         id: 1,
    //         category: "Food",
    //         limit: 100,
    //         spent: 50,
    //         period: "Daily",
    //     },
    //     {
    //         id: 2,
    //         category: "Transport",
    //         limit: 200,
    //         spent: 100,
    //         period: "Weekly",
    //     },

    //     {
    //         id: 3,
    //         category: "Entertainment",
    //         limit: 200,
    //         spent: 180,
    //         period: "Weekly",
    //     },
    //     {
    //         id: 4,
    //         category: "Shopping",
    //         limit: 500,
    //         spent: 700,
    //         period: "Monthly",
    //     },
    //     {
    //         id: 5,
    //         category: "Other",
    //         limit: 1000,
    //         spent: 1000,
    //         period: "Yearly",
    //     },
    // ])
    const cacheKey = 'budgets_' + user?.id;
    const { data: budgets = [], isLoading, refetch: refetchBudgets } = useGetData(() => getBudgets(user?.id as string),{
        cacheKey: cacheKey,
        enabled: !!user?.id,
    });
    const onDelete = (item: Budget) => {
        Alert.alert('Delete Budget', 'Are you sure you want to delete this budget?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', onPress: async () => { 
                try {
                    await deleteBudget(item.id as string);
                    invalidateCache(cacheKey);
                    refetchBudgets();
                    Alert.alert("Success", "Budget deleted successfully");
                } catch (error) {
                    console.error("Budget error:", error);
                    Alert.alert("Error", "Failed to delete budget");
                }
             } }
        ])
    }
    const onEdit = (item: Budget) => {
        setBudget(item)
        setShowForm(true)
    }
    const onBudgetAdd = async(data: any) => {
            try {
                // Simulate API call
                const payload = {
                    ...data, 
                    userId: user?.id as string,
                    spent: 0,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                }
                await createBudget(payload);
                Alert.alert("Success", "Budget saved successfully");
                invalidateCache(cacheKey);
                refetchBudgets();
                setShowForm(false)
                setBudget(undefined)
            } catch (error) {
                console.error("Budget error:", error);
                Alert.alert("Error", "Failed to save budget");
            }
        
    }
    const onBudgetEdit = async(data: any) => {
        try {
            const payload = {
                ...data,
                userId: user?.id as string,
                updatedAt: new Date().toISOString(),
            }
            await updateBudget(budget?.id as string, payload);
            invalidateCache(cacheKey);
            refetchBudgets();
            Alert.alert("Success", "Budget updated successfully");
            setShowForm(false)
            setBudget(undefined)
        } catch (error) {
            console.error("Budget error:", error);
            Alert.alert("Error", "Failed to update budget");
        }
    }
    return (
        <SafeAreaView edges={['top']} style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.text}>Budget Manger</Text>
                <TouchableOpacity style={styles.addButton}
                    onPress={() => { setShowForm(true); }}
                >
                    <MaterialIcons name="add" size={24} color="white" />
                </TouchableOpacity>
            </View>
            {isLoading ? <ActivityIndicator size="large" color="black" /> : <FlatList
                data={budgets as Budget[]}
                renderItem={({ item, index }: ListRenderItemInfo<Budget>) => {
                    return (
                        <BudgetItemCard
                            budget={item} key={index}
                            onEdit={onEdit}
                            onDelete={onDelete}
                        />
                    )
                }}
                keyExtractor={item => item.id.toString()}
                contentContainerStyle={styles.expenseList}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={<Text style={styles.emptyText}>No budget found</Text>}
            />}

            <BottomSheetModal
                visible={showForm}
                title={budget ? "Edit Budget" : "Add Budget"}
                onClose={() => {
                    setShowForm(false)
                    setBudget(undefined)
                }}
                height="70%"
            >
                <ScrollView showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.sheetScrollViewContent}>
                    <BudgetForm budget={budget} onSubmit={budget ? onBudgetEdit : onBudgetAdd} />
                </ScrollView>
            </BottomSheetModal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    scrollView: {
        flex: 1,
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
    floatingButtonIcon: {
        color: 'white',
    },
    sheetScrollViewContent: {
        paddingTop: 8,
        paddingBottom: 16,
    },
    itemCategoryText: {
        fontSize: 16,
        fontWeight: 'bold',
        // color: 'white',
    },
    itemAmountText: {
        fontSize: 16,
        fontWeight: 'bold',
        // color: 'white',
    },
    itemDescriptionText: {
        fontSize: 16,
        // color: 'white',
    },
    itemDateText: {
        fontSize: 16,
        color: 'white',
    },
    expenseList: {
        marginTop: 16,
        gap: 16,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: 'black',
        textAlign: 'center',
    },
    itemActions: {
        flexDirection: 'row',
        gap: 10,
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    itemInfo: {
        // borderWidth: 1,
        gap: 10,
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
    },
    itemDateInfo: {
        // borderWidth: 1,
        gap: 10,
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
        alignSelf: 'flex-end',
    },
    itemActionButton: {
        padding: 5,
        borderRadius: 8,
        backgroundColor: 'red',
    },
});