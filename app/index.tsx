import { router } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";


export default function Index() {
  useEffect(() => {
    // For now, redirect to auth. Later this we can check authentication status
    router.replace('/(auth)/login');
  }, []);

  return <View style={styles.container} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
});
