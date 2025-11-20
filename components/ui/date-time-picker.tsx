import { MaterialIcons } from "@expo/vector-icons";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import React, { useState } from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export type PickerMode = "date" | "time" | "datetime";

interface DateTimePickerProps {
    value: Date;
    onChange: (date: Date) => void;
    mode?: PickerMode;
    label?: string;
    placeholder?: string;
    minimumDate?: Date;
    maximumDate?: Date;
    disabled?: boolean;
    error?: string;
    showIcon?: boolean;
    formatDisplayValue?: (date: Date, mode: PickerMode) => string;
}

export const DateTimePickerComponent: React.FC<DateTimePickerProps> = ({
    value,
    onChange,
    mode = "date",
    label,
    placeholder,
    minimumDate,
    maximumDate,
    disabled = false,
    error,
    showIcon = true,
    formatDisplayValue,
}) => {
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);
    const [tempDate, setTempDate] = useState(value);

    const showDate = mode === "date" || mode === "datetime";
    const showTime = mode === "time" || mode === "datetime";

    const formatDate = (date: Date): string => {
        if (formatDisplayValue) {
            return formatDisplayValue(date, mode);
        }

        const options: Intl.DateTimeFormatOptions = {};
        
        if (showDate && !showTime) {
            options.year = "numeric";
            options.month = "long";
            options.day = "numeric";
        } else if (showTime && !showDate) {
            options.hour = "2-digit";
            options.minute = "2-digit";
            options.hour12 = true;
        } else {
            options.year = "numeric";
            options.month = "short";
            options.day = "numeric";
            options.hour = "2-digit";
            options.minute = "2-digit";
            options.hour12 = true;
        }

        return date.toLocaleDateString("en-US", options);
    };

    const handleDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
        if (Platform.OS === "android") {
            setShowDatePicker(false);
            if (event.type === "set" && selectedDate) {
                if (mode === "datetime") {
                    // Preserve time when updating date
                    const newDate = new Date(selectedDate);
                    newDate.setHours(tempDate.getHours());
                    newDate.setMinutes(tempDate.getMinutes());
                    setTempDate(newDate);
                    onChange(newDate);
                } else {
                    setTempDate(selectedDate);
                    onChange(selectedDate);
                }
            }
        } else {
            if (selectedDate) {
                if (mode === "datetime") {
                    const newDate = new Date(selectedDate);
                    newDate.setHours(tempDate.getHours());
                    newDate.setMinutes(tempDate.getMinutes());
                    setTempDate(newDate);
                } else {
                    setTempDate(selectedDate);
                    onChange(selectedDate);
                }
            }
        }
    };

    const handleTimeChange = (event: DateTimePickerEvent, selectedTime?: Date) => {
        if (Platform.OS === "android") {
            setShowTimePicker(false);
            if (event.type === "set" && selectedTime) {
                const newDate = new Date(tempDate);
                newDate.setHours(selectedTime.getHours());
                newDate.setMinutes(selectedTime.getMinutes());
                setTempDate(newDate);
                onChange(newDate);
            }
        } else {
            if (selectedTime) {
                const newDate = new Date(tempDate);
                newDate.setHours(selectedTime.getHours());
                newDate.setMinutes(selectedTime.getMinutes());
                setTempDate(newDate);
                onChange(newDate);
            }
        }
    };

    const handlePress = () => {
        if (disabled) return;

        if (mode === "datetime") {
            // For datetime, show date picker first
            setShowDatePicker(true);
        } else if (mode === "date") {
            setShowDatePicker(true);
        } else if (mode === "time") {
            setShowTimePicker(true);
        }
    };

    const getIcon = () => {
        if (mode === "time") {
            return "access-time";
        }
        return "calendar-today";
    };

    const displayValue = formatDate(value);

    return (
        <View style={styles.container}>
            {label && <Text style={styles.label}>{label}</Text>}
            <TouchableOpacity
                style={[
                    styles.pickerButton,
                    error && styles.pickerButtonError,
                    disabled && styles.pickerButtonDisabled,
                ]}
                onPress={handlePress}
                disabled={disabled}
                activeOpacity={0.7}
            >
                <View style={styles.pickerContent}>
                    {showIcon && (
                        <MaterialIcons
                            name={getIcon()}
                            size={20}
                            color={disabled ? "#9BA1A6" : error ? "#EF4444" : "#687076"}
                            style={styles.icon}
                        />
                    )}
                    <Text
                        style={[
                            styles.pickerText,
                            !displayValue && styles.placeholderText,
                            disabled && styles.disabledText,
                        ]}
                    >
                        {displayValue || placeholder || `Select ${mode}`}
                    </Text>
                </View>
                <MaterialIcons
                    name="arrow-drop-down"
                    size={24}
                    color={disabled ? "#9BA1A6" : error ? "#EF4444" : "#687076"}
                />
            </TouchableOpacity>

            {error && <Text style={styles.errorText}>{error}</Text>}

            {/* Date Picker */}
            {showDate && showDatePicker && (
                <DateTimePicker
                    value={tempDate}
                    mode="date"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={handleDateChange}
                    minimumDate={minimumDate}
                    maximumDate={maximumDate}
                    onTouchCancel={() => setShowDatePicker(false)}
                />
            )}

            {/* Time Picker */}
            {showTime && showTimePicker && (
                <DateTimePicker
                    value={tempDate}
                    mode="time"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={handleTimeChange}
                    is24Hour={false}
                    onTouchCancel={() => setShowTimePicker(false)}
                />
            )}

            {/* iOS: Show both pickers in a modal-like container */}
            {Platform.OS === "ios" && mode === "datetime" && showDatePicker && (
                <View style={styles.iosPickerContainer}>
                    <View style={styles.iosPickerHeader}>
                        <TouchableOpacity
                            onPress={() => {
                                setShowDatePicker(false);
                                setShowTimePicker(true);
                            }}
                            style={styles.iosPickerButton}
                        >
                            <Text style={styles.iosPickerButtonText}>Time</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => {
                                setShowDatePicker(false);
                            }}
                            style={[styles.iosPickerButton, styles.iosPickerButtonDone]}
                        >
                            <Text style={[styles.iosPickerButtonText, styles.iosPickerButtonDoneText]}>
                                Done
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            {Platform.OS === "ios" && mode === "datetime" && showTimePicker && (
                <View style={styles.iosPickerContainer}>
                    <View style={styles.iosPickerHeader}>
                        <TouchableOpacity
                            onPress={() => {
                                setShowTimePicker(false);
                                setShowDatePicker(true);
                            }}
                            style={styles.iosPickerButton}
                        >
                            <Text style={styles.iosPickerButtonText}>Date</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => {
                                setShowTimePicker(false);
                            }}
                            style={[styles.iosPickerButton, styles.iosPickerButtonDone]}
                        >
                            <Text style={[styles.iosPickerButtonText, styles.iosPickerButtonDoneText]}>
                                Done
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: "100%",
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#11181C",
        marginBottom: 8,
    },
    pickerButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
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
    pickerButtonError: {
        borderColor: "#EF4444",
    },
    pickerButtonDisabled: {
        opacity: 0.6,
    },
    pickerContent: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
    },
    icon: {
        marginRight: 12,
    },
    pickerText: {
        flex: 1,
        fontSize: 16,
        color: "#11181C",
    },
    placeholderText: {
        color: "#9BA1A6",
    },
    disabledText: {
        color: "#9BA1A6",
    },
    errorText: {
        color: "#EF4444",
        fontSize: 12,
        marginTop: 6,
        marginLeft: 4,
    },
    iosPickerContainer: {
        marginTop: 8,
    },
    iosPickerHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: "#F7F7F7",
        borderRadius: 8,
    },
    iosPickerButton: {
        padding: 8,
    },
    iosPickerButtonDone: {
        marginLeft: "auto",
    },
    iosPickerButtonText: {
        fontSize: 16,
        color: "#687076",
        fontWeight: "500",
    },
    iosPickerButtonDoneText: {
        color: "#0a7ea4",
        fontWeight: "600",
    },
});
