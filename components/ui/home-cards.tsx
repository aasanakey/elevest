import { Budget, Expense, Investment } from "@/types";
import { formatMoney, formatPercentage } from "@/util";
import { MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
import { format } from "date-fns";
import { useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ProgressBar } from "./progress-bar";

export const ExpensesCard = () => {
    return (
        <View style={cardStyles.container}>
            <View style={cardStyles.header}>
                <Text>Total Expenses</Text>
                <MaterialIcons name="account-balance-wallet" size={24} color="black" />
            </View>
            <View style={cardStyles.content}>
                <Text style={cardStyles.amount}>$100</Text>
                <Text>This Month</Text>
            </View>
        </View>
    );
}
export const BudgetCard = () => {
    return (
        <View style={cardStyles.container}>
            <View style={cardStyles.header}>
                <Text>Budget Status</Text>
                <MaterialIcons name="attach-money" size={24} color="black" />
            </View>
            <View style={cardStyles.content}>
                <Text style={cardStyles.amount}>55%</Text>
                <Text>$640.50 of $1150.00</Text>
            </View>
        </View>
    );
}

export const PortfolioValueCard = () => {
    return (
        <View style={cardStyles.container}>
            <View style={cardStyles.header}>
                <Text>Portfolio Value</Text>
                <MaterialIcons name="moving" size={24} color="black" />
            </View>
            <View style={cardStyles.content}>
                <Text style={cardStyles.amount}>$20400.00</Text>
                <Text>Invested: $18000.00</Text>
            </View>
        </View>
    );
}

export const PortfolioGainCard = () => {
    return (
        <View style={cardStyles.container}>
            <View style={cardStyles.header}>
                <Text>Portfolio Gain</Text>
                <MaterialCommunityIcons name="finance" size={24} color="green" />
            </View>
            <View style={cardStyles.content}>
                <Text style={{ ...cardStyles.amount, color: 'green' }}>$2400.00</Text>
                <Text style={{ color: 'green' }}>+13.33%</Text>
            </View>
        </View>
    );
}
const cardStyles = StyleSheet.create({
    container: {
        backgroundColor: 'white',
        padding: 16,
        borderRadius: 16,
        // shadowColor: '#000',
        // shadowOffset: { width: 0, height: 2 },
        // shadowOpacity: 0.25,
        // shadowRadius: 3.84,
        width: 280, // Fixed width for horizontal scrolling
        alignSelf: "flex-start",
        gap: 16,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    content: {
        alignItems: 'flex-start',
        gap: 4,
    },
    amount: {
        fontSize: 24,
        fontWeight: 'bold',
    },
});

export const ExpenseItemCard = ({ expense, onDelete, onEdit }: { expense: Expense, onDelete: (expense: Expense) => void, onEdit: (expense: Expense) => void }) => {
    return (
        <View style={expenseItemCardStyles.expenseListContainer}>
            <View style={expenseItemCardStyles.expenseItem}>
                <View style={expenseItemCardStyles.itemInfo}>
                    <Text style={expenseItemCardStyles.itemCategoryText}>{expense.category}</Text>
                    <Text style={expenseItemCardStyles.itemAmountText}>{formatMoney(expense.amount, 'USD')}</Text>
                    <Text style={expenseItemCardStyles.itemDescriptionText}>{expense.notes}</Text>
                </View>
                <View style={expenseItemCardStyles.itemDateInfo}>
                    <Text style={expenseItemCardStyles.itemDateText}>{format(new Date(expense.date), 'MMM d, yyyy')}</Text>
                    <View style={expenseItemCardStyles.itemActions}>
                        <TouchableOpacity onPress={() => onEdit(expense)}>
                            <MaterialIcons name="edit" size={18} color="black" />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => onDelete(expense)}>
                            <MaterialIcons name="delete" size={18} color="red" />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </View>
    );
}
const expenseItemCardStyles = StyleSheet.create({
    expenseListContainer: {
        backgroundColor: 'white',
        borderRadius: 16,
    },
    expenseItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        padding: 16,
    },
    itemCategoryText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    itemAmountText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    itemDescriptionText: {
        fontSize: 16,
    },
    itemDateText: {
        fontSize: 16,
    },
    expenseList: {
        marginTop: 16,
        gap: 16,
    },
    itemActions: {
        flexDirection: 'row',
        gap: 10,
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    itemInfo: {
        gap: 10,
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
    },
    itemDateInfo: {
        gap: 10,
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
        alignSelf: 'flex-end',
    },
});
export const BudgetItemCard = ({ budget, onDelete, onEdit }: { budget: Budget, onDelete: (budget: Budget) => void, onEdit: (budget: Budget) => void }) => {
    const getBudgetStatus = (budget: any) => {
        const percentage = (budget?.spent / budget?.limit) * 100;
        if (percentage >= 100) return { color: 'red', text: 'Over budget' };
        if (percentage >= 80) return { color: 'orange', text: 'Close to limit' };
        return { color: 'green', text: 'On track' };
    };

    const { color, text } = useMemo(() => getBudgetStatus(budget), [budget]);
    const remaining = useMemo(() => budget?.limit - budget?.spent, [budget]);
    const percentage = useMemo(() => (budget?.spent / budget?.limit) * 100, [budget]);
    return (
        <View style={budgetItemCardStyles.container}>
            <View style={budgetItemCardStyles.cardHeader}>
                <Text style={budgetItemCardStyles.headerText}>{budget?.category}</Text>
                <View style={budgetItemCardStyles.headerAction}>
                    <TouchableOpacity
                        onPress={() => onEdit(budget)}
                    >
                        <MaterialIcons name="edit" size={18} color="black" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => onDelete(budget)}
                    >
                        <MaterialIcons name="delete" size={18} color="red" />
                    </TouchableOpacity>
                </View>
            </View>
            <View style={budgetItemCardStyles.content}>
                <View style={budgetItemCardStyles.spentContainer}>
                    <Text>Spent</Text>
                    <Text>{formatMoney(budget?.spent || 0.00, 'USD')} / {formatMoney(budget.limit || 0.00, 'USD')}</Text>
                </View>
                <ProgressBar value={percentage} height={8} color={color} />
                <View style={budgetItemCardStyles.statusText}>
                    <Text style={{ ...budgetItemCardStyles.statusText, color: color }}>
                        {text}
                    </Text>
                    <Text style={budgetItemCardStyles.remainingText}>
                        {formatMoney(remaining || 0.00, 'USD')} remaining
                    </Text>
                </View>
                <Text style={budgetItemCardStyles.peroidText}>
                    {budget?.period} budget
                </Text>
            </View>
        </View>
    );
}

const budgetItemCardStyles = StyleSheet.create({
    container: {
        backgroundColor: 'white',
        padding: 16,
        borderRadius: 16,
        // shadowColor: '#000',
        // shadowOffset: { width: 0, height: 2 },
        // shadowOpacity: 0.25,
        // shadowRadius: 3.84,
        width: '100%',
        alignSelf: "flex-start",
        gap: 16,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: 2,
    },
    headerText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: 'black',
    },
    headerAction: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: 2,
        gap: 8,
    },
    content: {
        gap: 8,
    },
    spentContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 4,
        fontSize: 12,
    },
    statusText: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: 12,
        color: '#64748b',
    },
    remainingText: {
        fontSize: 12,
        // color: 'gray',
        // "text-slate-600"
    },
    peroidText: {
        fontSize: 12,
        color: '#64748b',
        textTransform: 'capitalize'
    },
});

export const PortfolioSummaryCard = ({ initialInvestment, currentValue }: { initialInvestment: number, currentValue: number }) => {
    const growth = useMemo(() => {
        return currentValue - initialInvestment;
    }, [initialInvestment, currentValue]);
    const growthPercentage = useMemo(() => {
        return formatPercentage((growth / initialInvestment), 2, 2);
    }, [growth, initialInvestment]);
    return (
        <View style={portfolioSummaryCardStyles.container}>
            <View style={cardStyles.header}>
                <Text>Portfolio Summary</Text>
                <MaterialCommunityIcons name="finance" size={24} color="green" />
            </View>
            <View style={portfolioSummaryCardStyles.content}>
                <View style={portfolioSummaryCardStyles.contentInvested}>
                    <Text style={portfolioSummaryCardStyles.investedText}>Total Invested </Text>
                    <Text>{formatMoney(initialInvestment, 'USD')}</Text>
                </View>
                <View style={portfolioSummaryCardStyles.contentGainLoss}>
                    <Text style={portfolioSummaryCardStyles.gainLossText}>Total Gain/Loss</Text>
                    <Text style={portfolioSummaryCardStyles.gainLossText}>{formatMoney(growth, 'USD')} ({growthPercentage})</Text>
                </View>
            </View>
        </View>
    );
}
const portfolioSummaryCardStyles = StyleSheet.create({
    container: {
        backgroundColor: 'white',
        padding: 16,
        borderRadius: 16,
        // shadowColor: '#000',
        // shadowOffset: { width: 0, height: 2 },
        // shadowOpacity: 0.25,
        // shadowRadius: 3.84,
        width: '100%',
        alignSelf: "flex-start",
        gap: 16,
    },
    content: {
        justifyContent: 'space-between',
        gap: 16,
    },
    contentInvested: {
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 4,
    },
    contentGainLoss: {
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 4,
    },
    gainLossText: {
        fontSize: 16,
        color: 'green',
        fontWeight: 'bold',
    },
    investedText: {
        fontSize: 16,
        color: 'black',
        fontWeight: 'bold',
    },
});

export const InvestmentItemCard = ({ investment, onEditPress, onDeletePress }: { investment: Investment, onEditPress: (investment: Investment) => void, onDeletePress: (investment: Investment) => void }) => {
    const growth = useMemo(() => {
        return investment.currentValue - investment.amount;
    }, [investment]);
    const growthPercentage = useMemo(() => {
        return formatPercentage((growth / investment.amount), 2, 2);
    }, [growth, investment.amount]);

    return (
        <View style={investmentItemCardStyles.investmentItem}>
            <View style={investmentItemCardStyles.investmentHeader}>
                <Text style={investmentItemCardStyles.investmentName}>{investment.name}</Text>
                <Text style={investmentItemCardStyles.investmentType}>{investment.type}</Text>
            </View>
            <View style={investmentItemCardStyles.investmentValueContainer}>
                <View>
                    <Text>Invested</Text>
                    <Text style={investmentItemCardStyles.investmentAmount}>{formatMoney(investment.amount)}</Text>
                </View>
                <View>
                    <Text>Current Value</Text>
                    <Text style={investmentItemCardStyles.investmentCurrentValue}>{formatMoney(investment.currentValue)}</Text>
                </View>
                <View>
                    <TouchableOpacity onPress={() => onEditPress(investment)}>
                        <MaterialIcons name="edit" size={24} color="black" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => onDeletePress(investment)}>
                        <MaterialIcons name="delete" size={24} color="red" />
                    </TouchableOpacity>
                </View>
            </View>
            <View style={investmentItemCardStyles.investmentSeparator} />
            <View style={investmentItemCardStyles.investmentGainContainer}>
                <Text style={{ ...investmentItemCardStyles.investmentGain, color: growth > 0 ? 'green' : 'red' }}>{formatMoney(growth)} ({growthPercentage})</Text>
                <Text style={investmentItemCardStyles.investmentPurchaseDate}>since:&nbsp;{new Date(investment.purchaseDate).toLocaleDateString()}</Text>
            </View>
        </View>
    );
}
const investmentItemCardStyles = StyleSheet.create({
    investmentItem: {
        // flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        padding: 16,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 8,
        gap: 8,
        backgroundColor: 'white',
    },
    investmentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        gap: 4,
    },
    investmentName: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    investmentType: {
        fontSize: 12,
        fontWeight: 'bold',
        color: 'gray',
    },
    investmentValueContainer: {
        width: '100%',
        flexDirection: 'row',
        // justifyContent: 'space-between',
        alignItems: 'center',
        gap: 16,//'30%',
        justifyContent: 'space-between',
    },
    investmentAmount: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    investmentCurrentValue: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    investmentSeparator: {
        width: '100%',
        height: 1,
        backgroundColor: '#e2e8f0',
    },
    investmentGainContainer: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    investmentGain: {
        fontSize: 16,
        fontWeight: 'bold',
        color: 'black'
    },
    investmentPurchaseDate: {
        fontSize: 12,
        fontWeight: 'bold',
        color: 'gray',
        textTransform: 'capitalize'
    },
});