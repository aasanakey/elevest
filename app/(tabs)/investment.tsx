import { InvestmentForm } from "@/components/form/expense";
import { BottomSheetModal } from "@/components/ui/dailog-modal";
import { InvestmentItemCard, PortfolioSummaryCard } from "@/components/ui/home-cards";
import { invalidateCache, useGetData } from "@/hooks/use-data";
import { useAuthStore } from "@/store";
import { Investment } from "@/types";
import { createInvestment, deleteInvestment, getInvestments, updateInvestment } from "@/util/firestore";
import { MaterialIcons } from "@expo/vector-icons";
import { useState } from "react";
import { ActivityIndicator, Alert, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, useColorScheme, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function InvestmentScreen() {
    const { user } = useAuthStore();
    const colorScheme = useColorScheme();
    const [showForm, setShowForm] = useState(false);
    const [investment, setInvestment] = useState<Investment | undefined>();
    // const [investments, setInvestments] = useState<Investment[]>([
    //     {
    //         id: '1',
    //         name: 'Apple Stock',
    //         type: 'Stocks',
    //         amount: 5000,
    //         currentValue: 5750,
    //         purchaseDate: '2025-01-15',
    //     },
    //     {
    //         id: '2',
    //         name: 'Bitcoin',
    //         type: 'Crypto',
    //         amount: 3000,
    //         currentValue: 3450,
    //         purchaseDate: '2025-03-20',
    //     },
    //     {
    //         id: '3',
    //         name: 'S&P 500 ETF',
    //         type: 'ETF',
    //         amount: 10000,
    //         currentValue: 11200,
    //         purchaseDate: '2024-06-10',
    //     },
    //     {
    //         id: '4',
    //         name: 'Mutual Fund',
    //         type: 'Mutual Fund',
    //         amount: 5000,
    //         currentValue: 4500,
    //         purchaseDate: '2025-01-15',
    //     },
    // ]);
    const cacheKey = `investments-${user?.id}`;
    const { data:investments,isLoading, refetch } = useGetData(() => getInvestments(user?.id as string),{
        enabled: !!user?.id,
        cacheKey,
    });

    const onEditPress = (item: any) => { 
        setInvestment(item);
        setShowForm(true);
    }
    const onDeletePress = (item: any) => {
        Alert.alert('Delete Investment', 'Are you sure you want to delete this investment?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', onPress: async () => {
                await deleteInvestment(item.id);
                refetch();
                invalidateCache(cacheKey);
                Alert.alert('Success','Investment deleted successfully.');
            } }
        ]);
    }
    const onAddInvestment = async (data:any) => {
        try {
            const payload = {
                ...data,
                userId: user?.id as string,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            }
            await createInvestment(payload);
            refetch();
            invalidateCache(cacheKey);
            Alert.alert('Success','Investment added successfully.');
        } catch (error) {
            Alert.alert('Error','Failed to add investment.');
        }
    }

    const onUpdateInvestment = async (data:any) => {
        try {
            const payload = {
                ...data,
                updatedAt: new Date().toISOString(),
            }
            await updateInvestment(investment?.id as string, payload);
            refetch();
            invalidateCache(cacheKey);
            Alert.alert('Success','Investment updated successfully.');
        } catch (error) {
            
        }
    }
    return (
        <SafeAreaView edges={['top']} style={styles.container}>
            <PortfolioSummaryCard initialInvestment={20400.00} currentValue={22800.00} />
            <View style={styles.header}>
                <Text style={styles.text}>Investments</Text>
                <TouchableOpacity style={styles.addButton}
                    onPress={() => { setShowForm(true); }}
                >
                    <MaterialIcons name="add" size={24} color="white" />
                </TouchableOpacity>
            </View>
            {isLoading ? <ActivityIndicator size="large" color="black" /> : <FlatList
                data={investments}
                renderItem={({ item, index }) => (
                    <InvestmentItemCard key={index} investment={item} onEditPress={onEditPress} onDeletePress={onDeletePress} />
                )}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.investmentList}
                ListEmptyComponent={<Text style={styles.emptyText}>No investments found</Text>}
            />}
            <BottomSheetModal
                visible={showForm}
                title={investment ? "Edit Investment" : "Add Investment"}
                onClose={() => {
                    setShowForm(false)
                    setInvestment(undefined)
                }}
                height="70%"
            >
                <ScrollView showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.sheetScrollViewContent}>
                    <InvestmentForm investment={investment} onSubmit={investment ? onUpdateInvestment : onAddInvestment} />
                </ScrollView>
            </BottomSheetModal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        gap: 16,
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
    investmentList: {
        gap: 16,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: 'black',
        textAlign: 'center',
    },
});