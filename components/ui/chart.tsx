import { StyleSheet, Text, View } from "react-native";
import { BarChart, BarChartData, PieChart, PieData } from "../charts";

export const ExpensePieChart = () => {
    const data: PieData[] = [
        { name: 'Food', value: 45.50 },
        { name: 'Transport', value: 25.00 },
        { name: 'Entertainment', value: 60.00 },
    ];

    return (
        <View style={styles.container}>
            <Text>Expenses by Category</Text>
            <View style={styles.content}>
                {data && data.length > 0 ? <PieChart data={data} /> : <Text>No expense data available</Text>}
            </View>
        </View>
    );
};

export const InvestmentPieChart = () => {

    const data: PieData[] = [
        { name: 'Stocks', value: 15000 },
        { name: 'Bonds', value: 5000 },
        { name: 'Crypto', value: 400 },
    ];

    return (
        <View style={styles.container}>
            <Text>Investment Portfolio</Text>
            <View style={styles.content}>
                {data && data.length > 0 ? <PieChart data={data} /> : <Text>No expense data available</Text>}
            </View>
        </View>
    );
};

export const BudgetBarChart = () => {
    const budgets = [
        {
            id: '1',
            category: 'Food',
            limit: 500,
            spent: 245.50,
            period: 'monthly',
        },
        {
            id: '2',
            category: 'Transport',
            limit: 200,
            spent: 125.00,
            period: 'monthly',
        },
        {
            id: '3',
            category: 'Entertainment',
            limit: 150,
            spent: 90.00,
            period: 'monthly',
        },
        {
            id: '4',
            category: 'Shopping',
            limit: 300,
            spent: 180.00,
            period: 'monthly',
        },
    ]

    const budgetChartData = budgets.map(budget => ({
        category: budget.category,
        spent: budget.spent,
        limit: budget.limit,
        remaining: budget.limit - budget.spent,
    }));

    const data: BarChartData[] = budgetChartData.map(budget => ({
        label: budget.category,
        values: [budget.spent, budget.limit, budget.remaining],
        colors: ['red', 'blue', 'lime'],
    }));
    
    return (
        <View style={styles.container}>
            <Text>Budget Overview</Text>
            <View style={styles.content}>
                {data && data.length > 0 ?
                    <BarChart type="grouped" data={data} width={300} height={250}
                     yAxisLabel="Amount" xAxisLabel="Category" 
                    />
                    : <Text>No expense data available</Text>
                }
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
        padding: 16,
        borderRadius: 16,
        // shadowColor: '#000',
        // shadowOffset: { width: 0, height: 2 },
        // shadowOpacity: 0.25,
        // shadowRadius: 3.84,
        minWidth: '100%',
        alignSelf: "flex-start",
        gap: 16,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});