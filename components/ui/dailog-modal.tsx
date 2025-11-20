import { MaterialIcons } from "@expo/vector-icons";
import React, { useEffect, useMemo } from "react";
import { Animated, Dimensions, Modal, PanResponder, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface DialogModalProps {
    visible: boolean;
    children: React.ReactNode;
    title?: string;
    onClose: () => void;
    height?: number | string;
}

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export const BottomSheetModal: React.FC<DialogModalProps> = ({
    visible,
    children,
    title,
    onClose,
    height = "70%",
}) => {
    const slideAnim = React.useRef(new Animated.Value(SCREEN_HEIGHT)).current;

    // Calculate numeric height from string percentage or use number directly
    const sheetHeight = useMemo(() => {
        if (typeof height === "string") {
            const percentage = parseFloat(height.replace("%", ""));
            return (percentage / 100) * SCREEN_HEIGHT;
        }
        return height;
    }, [height]);

    useEffect(() => {
        if (visible) {
            Animated.spring(slideAnim, {
                toValue: 0,
                useNativeDriver: true,
                tension: 65,
                friction: 11,
            }).start();
        } else {
            Animated.timing(slideAnim, {
                toValue: SCREEN_HEIGHT,
                duration: 250,
                useNativeDriver: true,
            }).start();
        }
    }, [visible]);

    const panResponder = React.useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_, gestureState) => {
                return gestureState.dy > 10;
            },
            onPanResponderMove: (_, gestureState) => {
                if (gestureState.dy > 0) {
                    slideAnim.setValue(gestureState.dy);
                }
            },
            onPanResponderRelease: (_, gestureState) => {
                if (gestureState.dy > 100) {
                    onClose();
                } else {
                    Animated.spring(slideAnim, {
                        toValue: 0,
                        useNativeDriver: true,
                        tension: 65,
                        friction: 11,
                    }).start();
                }
            },
        })
    ).current;

    if (!visible) return null;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={onClose}
        >
            <View style={bottomSheestyles.modalContainer}>
                <TouchableOpacity
                    style={bottomSheestyles.backdrop}
                    activeOpacity={1}
                    onPress={onClose}
                />
                <Animated.View
                    style={[
                        bottomSheestyles.bottomSheet,
                        {
                            height: sheetHeight,
                            transform: [{ translateY: slideAnim }],
                        },
                    ]}
                    {...panResponder.panHandlers}
                >
                    <View style={bottomSheestyles.handleIndicator} />
                    <View style={bottomSheestyles.header}>
                        {title && <Text style={bottomSheestyles.title}>{title}</Text>}
                        <TouchableOpacity onPress={onClose} style={bottomSheestyles.closeButton}>
                            <MaterialIcons name="close" size={24} color="#11181C" />
                        </TouchableOpacity>
                    </View>
                    <View style={bottomSheestyles.modalView}>{children}</View>
                </Animated.View>
            </View>
        </Modal>
    );
};

const bottomSheestyles = StyleSheet.create({
    modalContainer: {
        flex: 1,
        justifyContent: "flex-end",
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
    },
    bottomSheet: {
        backgroundColor: "#FFFFFF",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingTop: 8,
    },
    handleIndicator: {
        width: 40,
        height: 4,
        backgroundColor: "#E5E5E5",
        borderRadius: 2,
        alignSelf: "center",
        marginBottom: 16,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#E5E5E5",
        marginBottom: 16,
    },
    title: {
        fontSize: 20,
        fontWeight: "600",
        color: "#11181C",
    },
    closeButton: {
        padding: 4,
    },
    modalView: {
        flex: 1,
        paddingHorizontal: 16,
    },
});