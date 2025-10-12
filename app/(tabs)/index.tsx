import ModuleCard from "@/components/dashboard/ModuleCard";
import StatCard from "@/components/dashboard/StatCard";
import { BACKEND_URL } from "@env";
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import {
  BookOpen,
  Bot,
  Camera,
  Cloud,
  Droplets,
  MapPin,
  Sprout,
  Thermometer,
  Users
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import useGeolocation from "../../hooks/useGeolocation";

const IMAGE_UPLOAD_SERVICE_URL = `${BACKEND_URL}/upload`;

export default function HomeScreen() {
  const { location, error: locationError } = useGeolocation();
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        if (!location) return;
        setLoading(true);
        const res = await fetch(
          `${BACKEND_URL}/weather/current?latitude=${location.latitude}&longitude=${location.longitude}`
        );
        const data = await res.json();
        setWeatherData(data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchWeather();
  }, [location]);

  // ---------- Upload logic ----------
  const uploadImage = async (uri: string) => {
    try {
      const fileInfo = await FileSystem.getInfoAsync(uri);
      if (!fileInfo.exists) throw new Error("File not found.");

      const formData = new FormData();
      formData.append("file", {
        uri,
        name: "upload.jpg",
        type: "image/jpeg",
      } as any);
      if (location) {
        formData.append("latitude", location.latitude.toString());
        formData.append("longitude", location.longitude.toString());
      }

      const response = await fetch(`${IMAGE_UPLOAD_SERVICE_URL}/api/v1/upload`, {
        method: "POST",
        headers: { "Content-Type": "multipart/form-data" },
        body: formData,
      });

      if (!response.ok) throw new Error(await response.text());
      const data = await response.json();
      router.push({
        pathname: "/(diagnosis)/prediction",
        params: { data: JSON.stringify(data) },
      });
    } catch (e) {
      console.error(e);
      Alert.alert("Upload Failed", "Please try again later.");
    }
  };

  // ---------- Camera / Gallery ----------
  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Denied", "Camera access is required.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled) uploadImage(result.assets[0].uri);
  };

  const openGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Denied", "Gallery access is required.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled) uploadImage(result.assets[0].uri);
  };

  // ---------- UI ----------
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <Text style={styles.heading}>Welcome to LeafScan</Text>

        {/* Weather Section */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <MapPin color="#16a34a" size={20} />
            <Text style={styles.sectionTitle}>Current Location & Weather</Text>
          </View>

          {loading ? (
            <ActivityIndicator color="#16a34a" />
          ) : weatherData ? (
            <View style={styles.weatherGrid}>
              <WeatherItem
                icon={<MapPin color="#16a34a" size={22} />}
                label="Location"
                value={`${location?.latitude?.toFixed(3)}, ${location?.longitude?.toFixed(3)}`}
              />
              <WeatherItem
                icon={<Thermometer color="#f97316" size={22} />}
                label="Temperature"
                value={`${weatherData.current_temperature?.toFixed(1)}°C`}
              />
              <WeatherItem
                icon={<Cloud color="#3b82f6" size={22} />}
                label="Condition"
                value={
                  weatherData.current_temperature > 30
                    ? "Sunny"
                    : weatherData.current_temperature > 25
                    ? "Partly Cloudy"
                    : "Cloudy"
                }
              />
              <WeatherItem
                icon={<Droplets color="#06b6d4" size={22} />}
                label="Humidity"
                value={`${weatherData.current_relative_humidity}%`}
              />
            </View>
          ) : (
            <Text style={styles.placeholder}>Weather data unavailable</Text>
          )}
        </View>

        {/* Statistics */}
        <View style={styles.statsGrid}>
          <StatCard value="156" label="Plants Diagnosed" />
          <StatCard value="89%" label="Accuracy Rate" />
          <StatCard value="2.3k" label="Community Members" />
        </View>

        {/* Explore Modules */}
        <View style={styles.sectionHeader}>
          <Sprout color="#16a34a" size={22} />
          <Text style={styles.sectionTitle}>Explore Modules</Text>
        </View>
        <View style={styles.modulesGrid}>
          <ModuleCard
            title="Plant Diagnosis"
            desc="Upload or scan leaves for AI detection"
            color="#16a34a"
            icon={<Camera color="#fff" size={26} />}
            onPress={() => router.push("/(diagnosis)")}
          />
          <ModuleCard
            title="Community"
            desc="Connect with experts & gardeners"
            color="#3b82f6"
            icon={<Users color="#fff" size={26} />}
            onPress={() => router.push("/(tabs)/community")}
          />
          <ModuleCard
            title="Diseases"
            desc="View current and forecast data"
            color="#ff6900"
            icon={<BookOpen color="#fff" size={26} />}
            onPress={() => router.push("/(weather)/index")}
          />
          <ModuleCard
            title="Weather"
            desc="View 7 day forecast in my area"
            color="#22c55e"
            icon={<Cloud color="#fff" size={26} />}
            onPress={() => router.push("/(weather)/index")}
          />
          <ModuleCard
            title="My History"
            desc="View my past plant disease diagnoses"
            color="#00bba7"
            icon={<BookOpen color="#fff" size={26} />}
            onPress={() => router.push("/(weather)/index")}
          />
          <ModuleCard
            title="Chatbot"
            desc="AI powered plant care assistant"
            color="#ff6900"
            icon={<Bot color="#fff" size={26} />}
            onPress={() => router.push("/(weather)/index")}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const WeatherItem = ({ icon, label, value }) => (
  <View style={styles.weatherItem}>
    {icon}
    <View>
      <Text style={styles.weatherLabel}>{label}</Text>
      <Text style={styles.weatherValue}>{value}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  scroll: { padding: 30, paddingTop:50, paddingBottom: 30 },
  heading: {
    fontSize: 28,
    fontWeight: "700",
    color: "#16a34a",
    marginBottom: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: { fontSize: 18, fontWeight: "600", color: "#1f2937" },
  weatherGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  weatherItem: { flexDirection: "row", alignItems: "center", width: "48%", marginVertical: 6, gap: 8 },
  weatherLabel: { fontSize: 12, color: "#6b7280" },
  weatherValue: { fontSize: 15, fontWeight: "600", color: "#1f2937" },
  placeholder: { color: "#6b7280", textAlign: "center" },
  statsGrid: { flexDirection: "row", justifyContent: "space-between", marginBottom: 20 },
  modulesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 10,
  },
  startBtnText: { color: "#fff", fontWeight: "600" },
});
