import { Expense, Investment } from "@/types";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { DateTimePickerComponent } from "../ui/date-time-picker";
import { SelectDropdown } from "../ui/select-dropdown";

interface ExpenseFormData {
    amount: number;
    notes: string;
    date: string;
    category: string;
}

export const ExpenseForm = ({ expense }: { expense?: Expense }) => {
    const [isFocused, setIsFocused] = useState({
        amount: false,
        notes: false,
        date: false,
        category: false,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { control, handleSubmit, formState: { errors } } = useForm<ExpenseFormData>({
        defaultValues: {
            amount: expense?.amount || 0,
            notes: expense?.notes || "",
            date: expense?.date || "",
            category: expense?.category || "",
        }
    });

    const onSubmit = async (data: ExpenseFormData) => {
        try {
            // Simulate API call
            await new Promise((resolve) => setTimeout(resolve, 1000));
            console.log("Login data:", data);
            // Handle login logic here
            Alert.alert("Success", "Expense saved successfully");
        } catch (error) {
            console.error("Login error:", error);
        }
    }

    return (
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}
        >
            <View style={styles.formContainer}>
                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Category</Text>
                    <Controller
                        control={control}
                        name="category"
                        rules={{
                            required: "Category is required",
                            validate: {
                                isNumber: (value) => {
                                    const numValue = typeof value === "string" ? parseFloat(value) : value;
                                    if (isNaN(numValue)) {
                                        return "Amount must be a valid number";
                                    }
                                    return true;
                                },
                                isPositive: (value) => {
                                    const numValue = typeof value === "string" ? parseFloat(value) : value;
                                    if (numValue <= 0) {
                                        return "Amount must be greater than 0";
                                    }
                                    return true;
                                },
                                maxValue: (value) => {
                                    const numValue = typeof value === "string" ? parseFloat(value) : value;
                                    if (numValue > 1000000) {
                                        return "Amount cannot exceed $1,000,000";
                                    }
                                    return true;
                                },
                                decimalPlaces: (value) => {
                                    const numValue = typeof value === "string" ? parseFloat(value) : value;
                                    const strValue = String(value);
                                    const decimalParts = strValue.split(".");
                                    if (decimalParts.length > 1 && decimalParts[1].length > 2) {
                                        return "Amount can have at most 2 decimal places";
                                    }
                                    return true;
                                },
                            },
                        }}
                        render={({ field }) => (

                            <SelectDropdown
                                options={[
                                    { label: "Food", value: "Food" },
                                    { label: "Transport", value: "Transport" },
                                    { label: "Shopping", value: "Shopping" },
                                    { label: "Entertainment", value: "Entertainment" },
                                    { label: "Other", value: "Other" },
                                ]}
                                value={field.value}
                                onChange={field.onChange}
                                searchable={true}
                                placeholder="Select category"
                                emptyMessage="No categories found"
                                error={errors.category?.message}
                                showIcon={false}
                            />
                        )}
                    />
                </View>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Amount</Text>
                    <Controller
                        control={control}
                        name="amount"
                        rules={{
                            required: "Amount is required",
                            validate: {
                                isNumber: (value) => {
                                    const numValue = typeof value === "string" ? parseFloat(value) : value;
                                    if (isNaN(numValue)) {
                                        return "Amount must be a valid number";
                                    }
                                    return true;
                                },
                                isPositive: (value) => {
                                    const numValue = typeof value === "string" ? parseFloat(value) : value;
                                    if (numValue <= 0) {
                                        return "Amount must be greater than 0";
                                    }
                                    return true;
                                },
                                maxValue: (value) => {
                                    const numValue = typeof value === "string" ? parseFloat(value) : value;
                                    if (numValue > 1000000) {
                                        return "Amount cannot exceed $1,000,000";
                                    }
                                    return true;
                                },
                                decimalPlaces: (value) => {
                                    const numValue = typeof value === "string" ? parseFloat(value) : value;
                                    const strValue = String(value);
                                    const decimalParts = strValue.split(".");
                                    if (decimalParts.length > 1 && decimalParts[1].length > 2) {
                                        return "Amount can have at most 2 decimal places";
                                    }
                                    return true;
                                },
                            },
                        }}
                        render={({ field }) => (
                            <View style={[
                                styles.inputWrapper,
                                isFocused.amount && styles.inputWrapperFocused,
                                errors.amount && styles.inputWrapperError,
                            ]}>
                                <TextInput keyboardType="numeric" {...field}
                                    value={field?.value ? String(field.value) : ''}
                                    onChangeText={(text) => {
                                        // Allow only numbers and one decimal point
                                        const cleaned = text.replace(/[^0-9.]/g, "");
                                        // Prevent multiple decimal points
                                        const parts = cleaned.split(".");
                                        const formatted = parts.length > 2
                                            ? parts[0] + "." + parts.slice(1).join("")
                                            : cleaned;
                                        field.onChange(formatted);
                                    }}
                                    style={styles.input}
                                    onFocus={() => setIsFocused((prev) => ({ ...prev, amount: true }))}
                                    onBlur={() => setIsFocused((prev) => ({ ...prev, amount: false }))}
                                />
                            </View>
                        )}
                    />
                    {errors.amount && (
                        <Text style={styles.errorText}>{errors.amount.message}</Text>
                    )}
                </View>
                <View style={styles.inputContainer}>
                    <Controller
                        control={control}
                        name="date"
                        rules={{
                            required: "Date is required",
                            validate: {
                                isValidDate: (value) => {
                                    if (!value) return "Date is required";
                                    const date = new Date(value);
                                    if (isNaN(date.getTime())) {
                                        return "Please select a valid date";
                                    }
                                    return true;
                                },
                                notFuture: (value) => {
                                    if (!value) return true;
                                    const selectedDate = new Date(value);
                                    const today = new Date();
                                    today.setHours(23, 59, 59, 999); // End of today
                                    if (selectedDate > today) {
                                        return "Date cannot be in the future";
                                    }
                                    return true;
                                },
                                notTooOld: (value) => {
                                    if (!value) return true;
                                    const selectedDate = new Date(value);
                                    const oneYearAgo = new Date();
                                    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
                                    if (selectedDate < oneYearAgo) {
                                        return "Date cannot be more than 1 year ago";
                                    }
                                    return true;
                                },
                            },
                        }}
                        render={({ field }) => (
                            <DateTimePickerComponent
                                label="Date"
                                value={field.value ? new Date(field.value) : new Date()}
                                onChange={(date) => field.onChange(date.toISOString())}
                                mode="date"
                                placeholder="Select date and time"
                                error={errors.date?.message}
                                showIcon={true}
                                minimumDate={new Date()}
                            />
                        )}
                    />
                    {/* {errors.date && (
                        <Text style={styles.errorText}>{errors.date.message}</Text>
                    )} */}
                </View>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Description</Text>
                    <Controller
                        control={control} name="notes"
                        rules={{
                            required: "Description is required",
                            minLength: {
                                value: 3,
                                message: "Description must be at least 3 characters",
                            },
                            maxLength: {
                                value: 500,
                                message: "Description cannot exceed 500 characters",
                            },
                            validate: {
                                notOnlySpaces: (value) => {
                                    if (value.trim().length === 0) {
                                        return "Description cannot be only spaces";
                                    }
                                    return true;
                                },
                            },
                        }}
                        render={({ field }) => (
                            <View
                                style={[
                                    styles.inputWrapper,
                                    isFocused.notes && styles.inputWrapperFocused,
                                    errors.notes && styles.inputWrapperError,
                                ]}
                            >
                                <TextInput {...field} style={styles.input}
                                    editable={true}
                                    multiline={true}
                                    numberOfLines={10}
                                    onFocus={() => setIsFocused((prev) => ({ ...prev, description: true }))}
                                    onBlur={() => setIsFocused((prev) => ({ ...prev, description: false }))}
                                />
                            </View>
                        )}
                    />
                </View>

                <TouchableOpacity
                    style={[styles.loginButton, isSubmitting && styles.loginButtonDisabled]}
                    onPress={handleSubmit(onSubmit)}
                    disabled={isSubmitting}
                    activeOpacity={0.8}
                >
                    <Text style={styles.loginButtonText}>
                        {isSubmitting ? "Saving..." : "Save"}
                    </Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    )
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
    },
    formContainer: {
        width: "100%",
        maxWidth: 400,
        alignSelf: "center",
        gap: 16,
    },

    inputContainer: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#11181C",
        marginBottom: 8,
    },
    inputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F7F7F7",
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: "#E5E5E5",
        paddingHorizontal: 16,
        height: 56,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    inputWrapperFocused: {
        borderColor: "#0a7ea4",
        backgroundColor: "#FFFFFF",
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    inputWrapperError: {
        borderColor: "#EF4444",
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: "#11181C",
        paddingVertical: 0,
    },
    errorText: {
        color: "#EF4444",
        fontSize: 12,
        marginTop: 6,
        marginLeft: 4,
    },
    loginButton: {
        backgroundColor: "#0a7ea4",
        borderRadius: 12,
        height: 56,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 8,
        shadowColor: "#0a7ea4",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    loginButtonDisabled: {
        opacity: 0.6,
    },
    loginButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "600",
        letterSpacing: 0.5,
    },
});

interface BudgetFormData {
    category: string;
    limit: number;
    period: string;
}

export const BudgetForm = ({ budget }: { budget?: BudgetFormData }) => {
    const [isFocused, setIsFocused] = useState({
        limit: false,
        period: false,
        category: false,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { control, handleSubmit, formState: { errors } } = useForm<BudgetFormData>({
        defaultValues: {
            category: budget?.category || "",
            limit: budget?.limit || 0,
            period: budget?.period || "",
        }
    });

    const onSubmit = async (data: BudgetFormData) => {
        try {
            // Simulate API call
            await new Promise((resolve) => setTimeout(resolve, 1000));
            console.log("Login data:", data);
            // Handle login logic here
            Alert.alert("Success", "Budget saved successfully");
        } catch (error) {
            console.error("Budget error:", error);
        }
    }
    return (
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}
        >
            <View style={styles.formContainer}>
                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Category</Text>
                    <Controller
                        control={control}
                        name="category"
                        rules={{
                            required: "Category is required",
                            validate: {
                                isString: (value) => {
                                    if (typeof value !== "string") {
                                        return "Category must be a string";
                                    }
                                    return true;
                                }
                            }
                        }}
                        render={({ field }) => (

                            <SelectDropdown
                                options={[
                                    { label: "Food", value: "Food" },
                                    { label: "Transport", value: "Transport" },
                                    { label: "Shopping", value: "Shopping" },
                                    { label: "Entertainment", value: "Entertainment" },
                                    { label: "Other", value: "Other" },
                                ]}
                                value={field.value}
                                onChange={field.onChange}
                                searchable={true}
                                placeholder="Select category"
                                emptyMessage="No categories found"
                                error={errors.category?.message}
                                showIcon={false}
                            />
                        )}
                    />
                </View>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Budget Limit</Text>
                    <Controller
                        control={control}
                        name="limit"
                        rules={{
                            required: "Budget limit is required",
                            validate: {
                                isNumber: (value) => {
                                    const numValue = typeof value === "string" ? parseFloat(value) : value;
                                    if (isNaN(numValue)) {
                                        return "Budget limit must be a valid number";
                                    }
                                    return true;
                                },
                                isPositive: (value) => {
                                    const numValue = typeof value === "string" ? parseFloat(value) : value;
                                    if (numValue <= 0) {
                                        return "Budget limit must be greater than 0";
                                    }
                                    return true;
                                },

                                decimalPlaces: (value) => {
                                    const numValue = typeof value === "string" ? parseFloat(value) : value;
                                    const strValue = String(value);
                                    const decimalParts = strValue.split(".");
                                    if (decimalParts.length > 1 && decimalParts[1].length > 2) {
                                        return "Budget limit can have at most 2 decimal places";
                                    }
                                    return true;
                                },
                            },
                        }}
                        render={({ field }) => (
                            <View style={[
                                styles.inputWrapper,
                                isFocused.limit && styles.inputWrapperFocused,
                                errors.limit && styles.inputWrapperError,
                            ]}>
                                <TextInput keyboardType="numeric" {...field}
                                    value={field?.value ? String(field.value) : ''}
                                    onChangeText={(text) => {
                                        // Allow only numbers and one decimal point
                                        const cleaned = text.replace(/[^0-9.]/g, "");
                                        // Prevent multiple decimal points
                                        const parts = cleaned.split(".");
                                        const formatted = parts.length > 2
                                            ? parts[0] + "." + parts.slice(1).join("")
                                            : cleaned;
                                        field.onChange(formatted);
                                    }}
                                    style={styles.input}
                                    onFocus={() => setIsFocused((prev) => ({ ...prev, limit: true }))}
                                    onBlur={() => setIsFocused((prev) => ({ ...prev, limit: false }))}
                                />
                            </View>
                        )}
                    />
                    {errors.limit && (
                        <Text style={styles.errorText}>{errors.limit.message}</Text>
                    )}
                </View>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Period</Text>
                    <Controller
                        control={control}
                        name="period"
                        rules={{
                            required: "Period is required",
                            validate: {
                                isString: (value) => {
                                    if (typeof value !== "string") {
                                        return "Period must be a string";
                                    }
                                    return true;
                                }
                            }
                        }}
                        render={({ field }) => (

                            <SelectDropdown
                                options={[
                                    { label: "Daily", value: "Daily" },
                                    { label: "Weekly", value: "Weekly" },
                                    { label: "Monthly", value: "Monthly" },
                                    { label: "Yearly", value: "Yearly" },
                                ]}
                                value={field.value}
                                onChange={field.onChange}
                                searchable={true}
                                placeholder="Select period"
                                emptyMessage="No periods found"
                                error={errors.period?.message}
                                showIcon={false}
                            />
                        )}
                    />
                </View>
                <TouchableOpacity
                    style={[styles.loginButton, isSubmitting && styles.loginButtonDisabled]}
                    onPress={handleSubmit(onSubmit)}
                    disabled={isSubmitting}
                    activeOpacity={0.8}
                >
                    <Text style={styles.loginButtonText}>
                        {isSubmitting ? "Saving..." : "Save"}
                    </Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    )
}

interface InvestmentFormData {
    name: string;
    type: string;
    amount: number;
    currentValue: number;
    purchaseDate: string;
}

export const InvestmentForm = ({ investment }: { investment?: Investment }) => {
    const [isFocused, setIsFocused] = useState({
        name: false,
        type: false,
        amount: false,
        currentValue: false,
        purchaseDate: false,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { control, handleSubmit, setValue, formState: { errors } } = useForm<InvestmentFormData>({
        defaultValues: {
            name: investment?.name || "",
            type: investment?.type || "",
            amount: investment?.amount || 0,
            currentValue: investment?.currentValue || 0,
            purchaseDate: investment?.purchaseDate || "",
        }
    });

    const onSubmit = async (data: InvestmentFormData) => {
        try {
            // Simulate API call
            await new Promise((resolve) => setTimeout(resolve, 1000));
            console.log("Login data:", data);
            // Handle login logic here
            Alert.alert("Success", "Investment saved successfully");
        } catch (error) {
            console.error("Investment error:", error);
        }
    }
    return (
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}
        >
            <View style={styles.formContainer}>
                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Investment Name</Text>
                    <Controller
                        control={control}
                        name="name"
                        rules={{ required: "Investment name is required" }}
                        render={({ field }) => (
                            <View style={[
                                styles.inputWrapper,
                                isFocused.name && styles.inputWrapperFocused,
                                errors.name && styles.inputWrapperError,
                            ]}>
                                <TextInput {...field}
                                    value={field?.value ? String(field.value) : ''}
                                    onChangeText={field.onChange}
                                    style={styles.input} />
                            </View>
                        )}
                    />
                    {errors.name && (
                        <Text style={styles.errorText}>{errors.name.message}</Text>
                    )}
                </View>
                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Type</Text>
                    <Controller
                        control={control}
                        name="type"
                        rules={{ required: "Type is required" }}
                        render={({ field }) => (
                            <SelectDropdown
                                options={[
                                    { label: "Stocks", value: "Stocks" },
                                    { label: "Crypto", value: "Crypto" },
                                    { label: "ETF", value: "ETF" },
                                    { label: "Mutual Fund", value: "Mutual Fund" },
                                    { label: "Real Estate", value: "Real Estate" },
                                    { label: "Other", value: "Other" },
                                ]}
                                value={field.value}
                                onChange={field.onChange}
                                searchable={true}
                                placeholder="Select type"
                                emptyMessage="No type found"
                                error={errors.type?.message}
                                showIcon={false}
                            />
                        )}
                    />
                </View>
            </View>
            <View style={styles.inputContainer}>
                <Text style={styles.label}>Initial Investment Amount</Text>
                <Controller
                    control={control}
                    name="amount"
                    rules={{
                        required: "Amount is required",
                        validate: {
                            isNumber: (value) => {
                                const numValue = typeof value === "string" ? parseFloat(value) : value;
                                if (isNaN(numValue)) {
                                    return "Amount must be a valid number";
                                }
                                return true;
                            },
                            isPositive: (value) => {
                                const numValue = typeof value === "string" ? parseFloat(value) : value;
                                if (numValue <= 0) {
                                    return "Amount must be greater than 0";
                                }
                                return true;
                            },
                            // maxValue: (value) => {
                            //     const numValue = typeof value === "string" ? parseFloat(value) : value;
                            //     if (numValue > 1000000) {
                            //         return "Amount cannot exceed $1,000,000";
                            //     }
                            //     return true;
                            // },
                            decimalPlaces: (value) => {
                                const numValue = typeof value === "string" ? parseFloat(value) : value;
                                const strValue = String(value);
                                const decimalParts = strValue.split(".");
                                if (decimalParts.length > 1 && decimalParts[1].length > 2) {
                                    return "Amount can have at most 2 decimal places";
                                }
                                return true;
                            },
                        },
                    }}
                    render={({ field }) => (
                        <View style={[
                            styles.inputWrapper,
                            isFocused.amount && styles.inputWrapperFocused,
                            errors.amount && styles.inputWrapperError,
                        ]}>
                            <TextInput keyboardType="numeric" {...field}
                                value={field?.value ? String(field.value) : ''}
                                onChangeText={(text) => {
                                    // Allow only numbers and one decimal point
                                    const cleaned = text.replace(/[^0-9.]/g, "");
                                    // Prevent multiple decimal points
                                    const parts = cleaned.split(".");
                                    const formatted = parts.length > 2
                                        ? parts[0] + "." + parts.slice(1).join("")
                                        : cleaned;
                                    field.onChange(formatted);
                                    // set current value to the same as the initial 
                                    // investment amount for new entry
                                    if(!investment) {
                                        setValue("currentValue", formatted as unknown as number);
                                    }
                                }}
                                style={styles.input} />
                        </View>
                    )}
                />
                {errors.amount && (
                    <Text style={styles.errorText}>{errors.amount.message}</Text>
                )}
            </View>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Current Value</Text>
                    <Controller
                        control={control}
                        name="currentValue"
                        rules={{
                            required: "Current value is required",
                            validate: {
                                isNumber: (value) => {
                                    const numValue = typeof value === "string" ? parseFloat(value) : value;
                                    if (isNaN(numValue)) {
                                        return "Current value must be a valid number";
                                    }
                                    return true;
                                },
                                isPositive: (value) => {
                                    const numValue = typeof value === "string" ? parseFloat(value) : value;
                                    if (numValue <= 0) {
                                        return "Current value must be greater than 0";
                                    }
                                    return true;
                                },
                                // maxValue: (value) => {
                                //     const numValue = typeof value === "string" ? parseFloat(value) : value;
                                //     if (numValue > 1000000) {
                                //         return "Current value cannot exceed $1,000,000";
                                //     }
                                //     return true;
                                // },
                                decimalPlaces: (value) => {
                                    const numValue = typeof value === "string" ? parseFloat(value) : value;
                                    const strValue = String(value);
                                    const decimalParts = strValue.split(".");
                                    if (decimalParts.length > 1 && decimalParts[1].length > 2) {
                                        return "Current value can have at most 2 decimal places";
                                    }
                                    return true;
                                },
                            },
                        }}
                        render={({ field }) => (
                            <View style={[
                                styles.inputWrapper,
                                isFocused.currentValue && styles.inputWrapperFocused,
                                errors.currentValue && styles.inputWrapperError,
                            ]}>
                                <TextInput keyboardType="numeric" {...field}
                                    value={field?.value ? String(field.value) : ''}
                                    onChangeText={(text) => {
                                        // Allow only numbers and one decimal point
                                        const cleaned = text.replace(/[^0-9.]/g, "");
                                        // Prevent multiple decimal points
                                        const parts = cleaned.split(".");
                                        const formatted = parts.length > 2
                                            ? parts[0] + "." + parts.slice(1).join("")
                                            : cleaned;
                                        field.onChange(formatted);
                                    }}
                                    style={styles.input} />
                            </View>
                        )}
                    />
                    {errors.currentValue && (
                        <Text style={styles.errorText}>{errors.currentValue.message}</Text>
                    )}
                </View>
                <TouchableOpacity
                    style={[styles.loginButton, isSubmitting && styles.loginButtonDisabled]}
                    onPress={handleSubmit(onSubmit)}
                    disabled={isSubmitting}
                    activeOpacity={0.8}
                >
                    <Text style={styles.loginButtonText}>
                        {isSubmitting ? "Saving..." : "Save"}
                    </Text>
                </TouchableOpacity>
        </KeyboardAvoidingView>
    )
}

