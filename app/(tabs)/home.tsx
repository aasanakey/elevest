import { BudgetBarChart, ExpensePieChart, InvestmentPieChart } from "@/components/ui/chart";
import { BudgetCard, ExpensesCard, PortfolioGainCard, PortfolioValueCard } from "@/components/ui/home-cards";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
    return (
        <ScrollView>
            <SafeAreaView style={styles.container}>
                <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.cardsScrollViewContent}
                    style={styles.cardsScrollView}
                >
                    <ExpensesCard />
                    <BudgetCard />
                    <PortfolioValueCard />
                    <PortfolioGainCard />
                </ScrollView>
                <View style={styles.chartsContainer}>
                    <ExpensePieChart />
                    <BudgetBarChart />
                    <InvestmentPieChart />
                    
                </View>
            </SafeAreaView>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        padding: 16,
    },
    cardsScrollView: {
        marginBottom: 16,
    },
    cardsScrollViewContent: {
        flexDirection: 'row',
        gap: 16,
        paddingRight: 16,
    },
    chartsContainer: {
        flex: 1,
        justifyContent: 'space-between',
        gap: 16,
        marginTop: 16,
    },
});