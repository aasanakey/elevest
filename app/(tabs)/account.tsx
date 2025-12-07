import { useAuthStore } from "@/store";
import { firebaseAuth } from "@/util/firebase";
import { Feather, MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Account() {
  const { user } = useAuthStore();
  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Account Settings</Text>
        <View style={styles.userInfo}>
          <Text style={styles.userInfoText}>{user?.name}</Text>
          <Text style={styles.userInfoText}>{user?.email}</Text>
        </View>
        <View style={styles.cardContainer}>
          <MaterialIcons name="lock" size={24} color="black" />
          <Text style={styles.cardText}>Change Password</Text>
        </View>
        <View style={styles.cardContainer}>
          <MaterialIcons name="fingerprint" size={24} color="black" />
          <Text style={styles.cardText}>Login with Biometric</Text>
        </View>
        <View style={styles.cardContainer}>
          <Feather name="log-out" size={24} color="black" />
          <TouchableOpacity onPress={() => {
            firebaseAuth.signOut();
            router.replace('/(auth)/login');
          }}>
            <Text style={styles.cardText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  content: {
    flex: 1,
    gap: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  cardContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 10,
    minHeight: 50,
    backgroundColor: 'white',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 10,
  },
  cardText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  userInfo: {
    // flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 10,
    marginBottom: 10,
    // backgroundColor: 'white',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  userInfoText: {
    fontSize: 16,
    fontWeight: 'normal',
  },
});