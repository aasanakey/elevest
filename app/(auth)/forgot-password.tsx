import { ForgotPasswordForm } from "@/components/form/index";
import { Image, KeyboardAvoidingView, StyleSheet } from "react-native";

export default function ForgotPasswordScreen() {
    return (
        <KeyboardAvoidingView behavior="padding" style={styles.container}>
            <Image source={require('@/assets/images/icon.png')} style={styles.logo} />
            <ForgotPasswordForm />
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    logo: {
        width: 100,
        height: 100,
        marginBottom: 20,
        resizeMode: 'contain',
    },
});
