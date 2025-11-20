import { MaterialIcons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
    FlatList,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export interface SelectOption {
    label: string;
    value: string | number;
    disabled?: boolean;
}

interface SelectDropdownProps {
    options: SelectOption[];
    value?: string | number | (string | number)[];
    onChange: (value: string | number | (string | number)[] | null) => void;
    multiple?: boolean;
    label?: string;
    placeholder?: string;
    searchPlaceholder?: string;
    disabled?: boolean;
    error?: string;
    showIcon?: boolean;
    maxHeight?: number;
    emptyMessage?: string;
    searchable?: boolean;
}

export const SelectDropdown: React.FC<SelectDropdownProps> = ({
    options,
    value,
    onChange,
    multiple = false,
    label,
    placeholder = "Select an option",
    searchPlaceholder = "Search...",
    disabled = false,
    error,
    showIcon = true,
    maxHeight = 300,
    emptyMessage = "No options available",
    searchable = true,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    // Filter options based on search query
    const filteredOptions = useMemo(() => {
        if (!searchQuery.trim()) {
            return options;
        }
        const query = searchQuery.toLowerCase();
        return options.filter((option) =>
            option.label.toLowerCase().includes(query)
        );
    }, [options, searchQuery]);

    // Get selected values array
    const selectedValues = useMemo(() => {
        if (value === undefined || value === null) return [];
        return Array.isArray(value) ? value : [value];
    }, [value]);

    // Get display text
    const displayText = useMemo(() => {
        if (selectedValues.length === 0) {
            return placeholder;
        }
        if (multiple) {
            if (selectedValues.length === 1) {
                const option = options.find((opt) => opt.value === selectedValues[0]);
                return option?.label || placeholder;
            }
            return `${selectedValues.length} items selected`;
        } else {
            const option = options.find((opt) => opt.value === selectedValues[0]);
            return option?.label || placeholder;
        }
    }, [selectedValues, options, multiple, placeholder]);

    // Check if option is selected
    const isSelected = (optionValue: string | number) => {
        return selectedValues.includes(optionValue);
    };

    // Handle option selection
    const handleSelect = (option: SelectOption) => {
        if (option.disabled) return;

        if (multiple) {
            const currentValues = selectedValues as (string | number)[];
            const isCurrentlySelected = currentValues.includes(option.value);

            let newValues: (string | number)[];
            if (isCurrentlySelected) {
                newValues = currentValues.filter((v) => v !== option.value);
            } else {
                newValues = [...currentValues, option.value];
            }

            onChange(newValues.length > 0 ? newValues : null);
        } else {
            onChange(option.value);
            setIsOpen(false);
            setSearchQuery("");
        }
    };

    // Handle clear selection
    const handleClear = () => {
        onChange(null);
        setSearchQuery("");
    };

    // Close modal and reset search
    const handleClose = () => {
        setIsOpen(false);
        setSearchQuery("");
    };

    return (
        <View style={styles.container}>
            {label && <Text style={styles.label}>{label}</Text>}
            <TouchableOpacity
                style={[
                    styles.selectButton,
                    error && styles.selectButtonError,
                    disabled && styles.selectButtonDisabled,
                    isOpen && styles.selectButtonOpen,
                ]}
                onPress={() => !disabled && setIsOpen(true)}
                disabled={disabled}
                activeOpacity={0.7}
            >
                <View style={styles.selectContent}>
                    {showIcon && (
                        <MaterialIcons
                            name="list"
                            size={20}
                            color={disabled ? "#9BA1A6" : error ? "#EF4444" : "#687076"}
                            style={styles.icon}
                        />
                    )}
                    <Text
                        style={[
                            styles.selectText,
                            selectedValues.length === 0 && styles.placeholderText,
                            disabled && styles.disabledText,
                        ]}
                        numberOfLines={1}
                    >
                        {displayText}
                    </Text>
                    {selectedValues.length > 0 && !disabled && (
                        <TouchableOpacity
                            onPress={(e) => {
                                e.stopPropagation();
                                handleClear();
                            }}
                            style={styles.clearButton}
                        >
                            <MaterialIcons name="close" size={18} color="#687076" />
                        </TouchableOpacity>
                    )}
                </View>
                <MaterialIcons
                    name={isOpen ? "arrow-drop-up" : "arrow-drop-down"}
                    size={24}
                    color={disabled ? "#9BA1A6" : error ? "#EF4444" : "#687076"}
                />
            </TouchableOpacity>

            {error && <Text style={styles.errorText}>{error}</Text>}

            <Modal
                visible={isOpen}
                transparent
                animationType="fade"
                onRequestClose={handleClose}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={handleClose}
                >
                    <View style={styles.modalContent}>
                        <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
                            {/* Header */}
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>
                                    {multiple ? "Select Options" : "Select Option"}
                                </Text>
                                <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                                    <MaterialIcons name="close" size={24} color="#11181C" />
                                </TouchableOpacity>
                            </View>

                            {/* Search Input */}
                            {searchable && (
                                <View style={styles.searchContainer}>
                                    <MaterialIcons
                                        name="search"
                                        size={20}
                                        color="#687076"
                                        style={styles.searchIcon}
                                    />
                                    <TextInput
                                        style={styles.searchInput}
                                        placeholder={searchPlaceholder}
                                        placeholderTextColor="#9BA1A6"
                                        value={searchQuery}
                                        onChangeText={setSearchQuery}
                                        autoFocus={Platform.OS === "web"}
                                    />
                                    {searchQuery.length > 0 && (
                                        <TouchableOpacity
                                            onPress={() => setSearchQuery("")}
                                            style={styles.clearSearchButton}
                                        >
                                            <MaterialIcons name="close" size={18} color="#687076" />
                                        </TouchableOpacity>
                                    )}
                                </View>
                            )}

                            {/* Options List */}
                            {filteredOptions.length > 0 ? (
                                <FlatList
                                    data={filteredOptions}
                                    keyExtractor={(item) => String(item.value)}
                                    renderItem={({ item }) => {
                                        const selected = isSelected(item.value);
                                        return (
                                            <TouchableOpacity
                                                style={[
                                                    styles.optionItem,
                                                    selected && styles.optionItemSelected,
                                                    item.disabled && styles.optionItemDisabled,
                                                ]}
                                                onPress={() => handleSelect(item)}
                                                disabled={item.disabled}
                                                activeOpacity={0.7}
                                            >
                                                <View style={styles.optionContent}>
                                                    <Text
                                                        style={[
                                                            styles.optionText,
                                                            selected && styles.optionTextSelected,
                                                            item.disabled && styles.optionTextDisabled,
                                                        ]}
                                                    >
                                                        {item.label}
                                                    </Text>
                                                    {selected && (
                                                        <MaterialIcons
                                                            name={
                                                                multiple
                                                                    ? "check-box"
                                                                    : "check-circle"
                                                            }
                                                            size={20}
                                                            color="#0a7ea4"
                                                        />
                                                    )}
                                                    {!selected && multiple && (
                                                        <MaterialIcons
                                                            name="check-box-outline-blank"
                                                            size={20}
                                                            color="#E5E5E5"
                                                        />
                                                    )}
                                                </View>
                                            </TouchableOpacity>
                                        );
                                    }}
                                    style={[styles.optionsList, { maxHeight }]}
                                    nestedScrollEnabled
                                />
                            ) : (
                                <View style={styles.emptyContainer}>
                                    <MaterialIcons name="inbox" size={48} color="#9BA1A6" />
                                    <Text style={styles.emptyText}>
                                        {searchQuery ? "No results found" : emptyMessage}
                                    </Text>
                                </View>
                            )}

                            {/* Footer for multiple selection */}
                            {multiple && selectedValues.length > 0 && (
                                <View style={styles.modalFooter}>
                                    <Text style={styles.footerText}>
                                        {selectedValues.length} item{selectedValues.length !== 1 ? "s" : ""}{" "}
                                        selected
                                    </Text>
                                    <TouchableOpacity
                                        style={styles.doneButton}
                                        onPress={handleClose}
                                    >
                                        <Text style={styles.doneButtonText}>Done</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>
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
    selectButton: {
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
    selectButtonOpen: {
        borderColor: "#0a7ea4",
        backgroundColor: "#FFFFFF",
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    selectButtonError: {
        borderColor: "#EF4444",
    },
    selectButtonDisabled: {
        opacity: 0.6,
    },
    selectContent: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
    },
    icon: {
        marginRight: 12,
    },
    selectText: {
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
    clearButton: {
        marginLeft: 8,
        padding: 4,
    },
    errorText: {
        color: "#EF4444",
        fontSize: 12,
        marginTop: 6,
        marginLeft: 4,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    modalContent: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        width: "100%",
        maxWidth: 400,
        maxHeight: "80%",
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10,
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#E5E5E5",
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "600",
        color: "#11181C",
    },
    closeButton: {
        padding: 4,
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F7F7F7",
        borderRadius: 12,
        margin: 16,
        marginBottom: 8,
        paddingHorizontal: 12,
        height: 44,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: "#11181C",
        paddingVertical: 0,
    },
    clearSearchButton: {
        padding: 4,
        marginLeft: 8,
    },
    optionsList: {
        maxHeight: 300,
    },
    optionItem: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#F7F7F7",
    },
    optionItemSelected: {
        backgroundColor: "#F0F9FF",
    },
    optionItemDisabled: {
        opacity: 0.5,
    },
    optionContent: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    optionText: {
        flex: 1,
        fontSize: 16,
        color: "#11181C",
    },
    optionTextSelected: {
        color: "#0a7ea4",
        fontWeight: "500",
    },
    optionTextDisabled: {
        color: "#9BA1A6",
    },
    emptyContainer: {
        padding: 40,
        alignItems: "center",
        justifyContent: "center",
    },
    emptyText: {
        marginTop: 12,
        fontSize: 14,
        color: "#9BA1A6",
        textAlign: "center",
    },
    modalFooter: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: "#E5E5E5",
    },
    footerText: {
        fontSize: 14,
        color: "#687076",
    },
    doneButton: {
        backgroundColor: "#0a7ea4",
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 8,
    },
    doneButtonText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "600",
    },
});
