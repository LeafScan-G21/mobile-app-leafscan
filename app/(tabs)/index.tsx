// import ModuleCard from "@/components/dashboard/ModuleCard";
// import StatCard from "@/components/dashboard/StatCard";
// import { BACKEND_URL } from "@env";
// import * as FileSystem from "expo-file-system";
// import * as ImagePicker from "expo-image-picker";
// import { router } from "expo-router";
// import {
//   BookOpen,
//   Bot,
//   Camera,
//   Cloud,
//   Droplets,
//   MapPin,
//   Sprout,
//   Thermometer,
//   Users
// } from "lucide-react-native";
// import React, { useEffect, useState } from "react";
// import {
//   ActivityIndicator,
//   Alert,
//   SafeAreaView,
//   ScrollView,
//   StyleSheet,
//   Text,
//   View
// } from "react-native";
// import useGeolocation from "../../hooks/useGeolocation";

// const IMAGE_UPLOAD_SERVICE_URL = `${BACKEND_URL}/upload`;

// export default function HomeScreen() {
//   const { location, error: locationError } = useGeolocation();
//   const [weatherData, setWeatherData] = useState<any>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const fetchWeather = async () => {
//       try {
//         if (!location) return;
//         setLoading(true);
//         const res = await fetch(
//           `${BACKEND_URL}/weather/current?latitude=${location.latitude}&longitude=${location.longitude}`
//         );
//         const data = await res.json();
//         setWeatherData(data.data);
//       } catch (err) {
//         console.error(err);
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchWeather();
//   }, [location]);

//   // ---------- Upload logic ----------
//   const uploadImage = async (uri: string) => {
//     try {
//       const fileInfo = await FileSystem.getInfoAsync(uri);
//       if (!fileInfo.exists) throw new Error("File not found.");

//       const formData = new FormData();
//       formData.append("file", {
//         uri,
//         name: "upload.jpg",
//         type: "image/jpeg",
//       } as any);
//       if (location) {
//         formData.append("latitude", location.latitude.toString());
//         formData.append("longitude", location.longitude.toString());
//       }

//       const response = await fetch(`${IMAGE_UPLOAD_SERVICE_URL}/api/v1/upload`, {
//         method: "POST",
//         headers: { "Content-Type": "multipart/form-data" },
//         body: formData,
//       });

//       if (!response.ok) throw new Error(await response.text());
//       const data = await response.json();
//       router.push({
//         pathname: "/(diagnosis)/prediction",
//         params: { data: JSON.stringify(data) },
//       });
//     } catch (e) {
//       console.error(e);
//       Alert.alert("Upload Failed", "Please try again later.");
//     }
//   };

//   // ---------- Camera / Gallery ----------
//   const openCamera = async () => {
//     const { status } = await ImagePicker.requestCameraPermissionsAsync();
//     if (status !== "granted") {
//       Alert.alert("Permission Denied", "Camera access is required.");
//       return;
//     }
//     const result = await ImagePicker.launchCameraAsync({
//       mediaTypes: ImagePicker.MediaTypeOptions.Images,
//       allowsEditing: true,
//       quality: 1,
//     });
//     if (!result.canceled) uploadImage(result.assets[0].uri);
//   };

//   const openGallery = async () => {
//     const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
//     if (status !== "granted") {
//       Alert.alert("Permission Denied", "Gallery access is required.");
//       return;
//     }
//     const result = await ImagePicker.launchImageLibraryAsync({
//       mediaTypes: ImagePicker.MediaTypeOptions.Images,
//       allowsEditing: true,
//       quality: 1,
//     });
//     if (!result.canceled) uploadImage(result.assets[0].uri);
//   };

//   // ---------- UI ----------
//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView contentContainerStyle={styles.scroll}>
//         {/* Header */}
//         <Text style={styles.heading}>Welcome to LeafScan</Text>

//         {/* Weather Section */}
//         <View style={styles.card}>
//           <View style={styles.sectionHeader}>
//             <MapPin color="#16a34a" size={20} />
//             <Text style={styles.sectionTitle}>Current Location & Weather</Text>
//           </View>

//           {loading ? (
//             <ActivityIndicator color="#16a34a" />
//           ) : weatherData ? (
//             <View style={styles.weatherGrid}>
//               <WeatherItem
//                 icon={<MapPin color="#16a34a" size={22} />}
//                 label="Location"
//                 value={`${location?.latitude?.toFixed(3)}, ${location?.longitude?.toFixed(3)}`}
//               />
//               <WeatherItem
//                 icon={<Thermometer color="#f97316" size={22} />}
//                 label="Temperature"
//                 value={`${weatherData.current_temperature?.toFixed(1)}°C`}
//               />
//               <WeatherItem
//                 icon={<Cloud color="#3b82f6" size={22} />}
//                 label="Condition"
//                 value={
//                   weatherData.current_temperature > 30
//                     ? "Sunny"
//                     : weatherData.current_temperature > 25
//                     ? "Partly Cloudy"
//                     : "Cloudy"
//                 }
//               />
//               <WeatherItem
//                 icon={<Droplets color="#06b6d4" size={22} />}
//                 label="Humidity"
//                 value={`${weatherData.current_relative_humidity}%`}
//               />
//             </View>
//           ) : (
//             <Text style={styles.placeholder}>Weather data unavailable</Text>
//           )}
//         </View>

//         {/* Statistics */}
//         <View style={styles.statsGrid}>
//           <StatCard value="156" label="Plants Diagnosed" />
//           <StatCard value="89%" label="Accuracy Rate" />
//           <StatCard value="2.3k" label="Community Members" />
//         </View>

//         {/* Explore Modules */}
//         <View style={styles.sectionHeader}>
//           <Sprout color="#16a34a" size={22} />
//           <Text style={styles.sectionTitle}>Explore Modules</Text>
//         </View>
//         <View style={styles.modulesGrid}>
//           <ModuleCard
//             title="Plant Diagnosis"
//             desc="Upload or scan leaves for AI detection"
//             color="#16a34a"
//             icon={<Camera color="#fff" size={26} />}
//             onPress={() => router.push("/(diagnosis)")}
//           />
//           <ModuleCard
//             title="Community"
//             desc="Connect with experts & gardeners"
//             color="#3b82f6"
//             icon={<Users color="#fff" size={26} />}
//             onPress={() => router.push("/(tabs)/community")}
//           />
//           <ModuleCard
//             title="Diseases"
//             desc="View current and forecast data"
//             color="#ff6900"
//             icon={<BookOpen color="#fff" size={26} />}
//             onPress={() => router.push("/(disease)")}
//           />
//           <ModuleCard
//             title="Weather"
//             desc="View 7 day forecast in my area"
//             color="#22c55e"
//             icon={<Cloud color="#fff" size={26} />}
//             onPress={() => router.push("/(weather)/index")}
//           />
//           <ModuleCard
//             title="My History"
//             desc="View my past plant disease diagnoses"
//             color="#00bba7"
//             icon={<BookOpen color="#fff" size={26} />}
//             onPress={() => router.push("/(weather)/index")}
//           />
//           <ModuleCard
//             title="Chatbot"
//             desc="AI powered plant care assistant"
//             color="#ff6900"
//             icon={<Bot color="#fff" size={26} />}
//             onPress={() => router.push("/(chat)")}
//           />
//         </View>
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// const WeatherItem = ({ icon, label, value }) => (
//   <View style={styles.weatherItem}>
//     {icon}
//     <View>
//       <Text style={styles.weatherLabel}>{label}</Text>
//       <Text style={styles.weatherValue}>{value}</Text>
//     </View>
//   </View>
// );

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#f9fafb" },
//   scroll: { padding: 30, paddingTop:50, paddingBottom: 30 },
//   heading: {
//     fontSize: 28,
//     fontWeight: "700",
//     color: "#16a34a",
//     marginBottom: 20,
//   },
//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 16,
//     marginBottom: 20,
//     shadowColor: "#000",
//     shadowOpacity: 0.05,
//     shadowRadius: 4,
//     elevation: 2,
//   },
//   sectionHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 12,
//     gap: 8,
//   },
//   sectionTitle: { fontSize: 18, fontWeight: "600", color: "#1f2937" },
//   weatherGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
//   weatherItem: { flexDirection: "row", alignItems: "center", width: "48%", marginVertical: 6, gap: 8 },
//   weatherLabel: { fontSize: 12, color: "#6b7280" },
//   weatherValue: { fontSize: 15, fontWeight: "600", color: "#1f2937" },
//   placeholder: { color: "#6b7280", textAlign: "center" },
//   statsGrid: { flexDirection: "row", justifyContent: "space-between", marginBottom: 20 },
//   modulesGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//     marginTop: 10,
//   },
//   startBtnText: { color: "#fff", fontWeight: "600" },
// });

import { BACKEND_URL } from "@env";
import { LinearGradient } from 'expo-linear-gradient';
import { router } from "expo-router";
import {
  BookOpen,
  Bot,
  Camera,
  Cloud,
  MapPin,
  Users
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import Animated, {
  FadeInDown,
  FadeInRight,
  FadeInUp
} from "react-native-reanimated";
import useGeolocation from "../../hooks/useGeolocation";

const { width } = Dimensions.get('window');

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

  // Chart data for weekly diagnoses
  const chartData = [
    { day: "Mon", value: 12 },
    { day: "Tue", value: 20 },
    { day: "Wed", value: 15 },
    { day: "Thu", value: 22 },
    { day: "Fri", value: 17 },
    { day: "Sat", value: 24 },
    { day: "Sun", value: 19 },
  ];

  const maxValue = Math.max(...chartData.map(d => d.value));

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(600).springify()}>
          <Text style={styles.greeting}>Welcome back</Text>
          <Text style={styles.username}>Farmer</Text>
        </Animated.View>

        {/* Stats Grid */}
        <Animated.View 
          entering={FadeInUp.delay(200).duration(600).springify()}
          style={styles.statsContainer}
        >
          <EnhancedStatCard
            value="156"
            label="Diagnoses"
            gradient={['rgba(16, 185, 129, 0.1)', 'rgba(16, 185, 129, 0.05)']}
            delay={0}
          />
          <EnhancedStatCard
            value="89%"
            label="Accuracy Rate"
            gradient={['rgba(245, 158, 11, 0.1)', 'rgba(245, 158, 11, 0.05)']}
            delay={100}
          />
          <EnhancedStatCard
            value="2.3k"
            label="Community"
            gradient={['rgba(59, 130, 246, 0.1)', 'rgba(59, 130, 246, 0.05)']}
            delay={200}
          />
        </Animated.View>

        {/* Main Content Grid */}
        <View style={styles.mainGrid}>
          {/* Left Column - Chart and Modules */}
          <View style={styles.leftColumn}>
            {/* Weekly Chart */}
            <Animated.View entering={FadeInRight.delay(400).duration(600).springify()}>
              <View style={styles.chartCard}>
                <View style={styles.chartHeader}>
                  <View>
                    <Text style={styles.chartSubtitle}>Weekly Diagnoses</Text>
                    <Text style={styles.chartTitle}>Insights</Text>
                  </View>
                  <Text style={styles.chartUpdate}>Updated just now</Text>
                </View>
                
                <View style={styles.chartContainer}>
                  {chartData.map((item, index) => (
                    <Animated.View 
                      key={item.day}
                      entering={FadeInUp.delay(600 + index * 50).duration(400).springify()}
                      style={styles.barContainer}
                    >
                      <View style={styles.barWrapper}>
                        <LinearGradient
                          colors={['#10b981', 'rgba(16, 185, 129, 0.3)']}
                          style={[styles.bar, { height: `${(item.value / maxValue) * 100}%` }]}
                        />
                      </View>
                      <Text style={styles.barLabel}>{item.day}</Text>
                    </Animated.View>
                  ))}
                </View>
              </View>
            </Animated.View>
          </View>

          {/* Right Column - Weather */}
          <Animated.View 
            entering={FadeInRight.delay(500).duration(600).springify()}
            style={styles.weatherColumn}
          >
            <View style={styles.weatherCard}>
              <View style={styles.weatherHeader}>
                <MapPin color="#10b981" size={20} />
                <View style={{ marginLeft: 8 }}>
                  <Text style={styles.weatherSubtitle}>Current Location</Text>
                  <Text style={styles.weatherLocation}>
                    {location ? `${location.latitude.toFixed(3)}, ${location.longitude.toFixed(3)}` : "Unknown"}
                  </Text>
                </View>
              </View>

              {loading ? (
                <ActivityIndicator color="#10b981" size="large" style={{ marginTop: 20 }} />
              ) : weatherData ? (
                <View style={styles.weatherContent}>
                  <Text style={styles.temperature}>
                    {weatherData.current_temperature?.toFixed(1)}°C
                  </Text>
                  
                  <View style={styles.weatherMeta}>
                    <Cloud color="#6b7280" size={20} />
                    <Text style={styles.weatherMetaText}>
                      {weatherData.current_relative_humidity}% humidity
                    </Text>
                  </View>

                  <View style={styles.weatherGrid}>
                    <View style={styles.weatherMiniCard}>
                      <Text style={styles.weatherMiniLabel}>Rain Precipitation</Text>
                      <Text style={styles.weatherMiniValue}>
                        {weatherData.current_rain} %
                      </Text>
                    </View>
                    <View style={styles.weatherMiniCard}>
                      <Text style={styles.weatherMiniLabel}>Humidity</Text>
                      <Text style={styles.weatherMiniValue}>
                        {weatherData.current_relative_humidity}%
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.weatherDescription}>
                    {weatherData.current_temperature > 30
                      ? "Clear skies"
                      : weatherData.current_temperature > 25
                      ? "Partly cloudy"
                      : "Cloudy"}
                  </Text>
                </View>
              ) : (
                <Text style={styles.weatherError}>Weather data not available</Text>
              )}
            </View>
          </Animated.View>
        </View>

        {/* Explore Modules */}
        <Animated.View entering={FadeInUp.delay(600).duration(600).springify()}>
          <View style={styles.modulesHeader}>
            <Text style={styles.modulesTitle}>Explore Modules</Text>
          </View>

          <View style={styles.modulesGrid}>
            <TouchableOpacity onPress={()=>{router.push("/(diagnosis)")}}>
            <EnhancedModuleCard
              title="Plant Diagnosis"
              desc="Upload or scan leaves"
              color="#10b981"
              icon={<Camera color="#fff" size={28} />}
              onPress={() => router.push("/(diagnosis)")}
              delay={700}
            />
            </TouchableOpacity>
            <TouchableOpacity onPress={()=>{router.push("/(forum)")}}>
            <EnhancedModuleCard
              title="Community"
              desc="Connect with experts"
              color="#3b82f6"
              icon={<Users color="#fff" size={28} />}
              onPress={() => router.push("/(tabs)/community")}
              delay={750}
            />
            </TouchableOpacity>
            <TouchableOpacity onPress={()=>{router.push("/(disease)")}}>
            <EnhancedModuleCard
              title="Disease Info"
              desc="Comprehensive database"
              color="#f97316"
              icon={<BookOpen color="#fff" size={28} />}
              onPress={() => router.push("/(disease)")}
              delay={800}
            />
            </TouchableOpacity>
            <TouchableOpacity onPress={()=>{router.push("/(weather)/index")}}>
            <EnhancedModuleCard
              title="Weather"
              desc="7-day forecast"
              color="#22c55e"
              icon={<Cloud color="#fff" size={28} />}
              onPress={() => router.push("/(weather)/index")}
              delay={850}
            />
            </TouchableOpacity>
            <TouchableOpacity onPress={()=>{router.push("/(history)")}}>
            <EnhancedModuleCard
              title="My History"
              desc="Past diagnoses"
              color="#14b8a6"
              icon={<BookOpen color="#fff" size={28} />}
              onPress={() => router.push("/(weather)/index")}
              delay={900}
            />
            </TouchableOpacity>
            <TouchableOpacity onPress={()=>{router.push("/(chat)")}}>
            <EnhancedModuleCard
              title="Chatbot"
              desc="AI assistant"
              color="#f59e0b"
              icon={<Bot color="#fff" size={28} />}
              onPress={() => router.push("/(chat)")}
              delay={950}
            />
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Floating Chatbot Button */}
      <Animated.View 
        entering={FadeInUp.delay(1000).duration(600).springify()}
        style={styles.floatingButton}
      >
        <LinearGradient
          colors={['#10b981', '#059669']}
          style={styles.floatingGradient}
        >
          <Bot color="#fff" size={28} />
        </LinearGradient>
        <Text style={styles.floatingLabel}>Ask LeafScan</Text>
      </Animated.View>
    </SafeAreaView>
  );
}

// Enhanced Stat Card Component
const EnhancedStatCard = ({ value, label, gradient, delay }) => (
  <Animated.View 
    entering={FadeInUp.delay(delay).duration(600).springify()}
    style={styles.statCard}
  >
    <LinearGradient
      colors={gradient}
      style={styles.statGradient}
    >
      <View style={styles.statContent}>
        <View>
          <Text style={styles.statLabel}>{label}</Text>
          <Text style={styles.statValue}>{value}</Text>
        </View>
      </View>
    </LinearGradient>
  </Animated.View>
);

// Enhanced Module Card Component
const EnhancedModuleCard = ({ title, desc, color, icon, onPress, delay }) => (
  <Animated.View 
    entering={FadeInUp.delay(delay).duration(600).springify()}
    style={styles.moduleCard}
  >
    <View style={styles.moduleContent}>
      <View style={[styles.moduleIcon, { backgroundColor: color }]}>
        {icon}
      </View>
      <Text style={styles.moduleTitle}>{title}</Text>
      <Text style={styles.moduleDesc}>{desc}</Text>
      <View style={styles.moduleButton}>
      </View>
    </View>
  </Animated.View>
);

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#ffffff" 
  },
  scroll: { 
    padding: 20, 
    paddingTop: 60, 
    paddingBottom: 50 
  },
  greeting: {
    fontSize: 28,
    fontWeight: "700",
    color: "#15803d",
    marginBottom: 4,
  },
  username: {
    fontSize: 32,
    fontWeight: "800",
    color: "#1f2937",
    marginBottom: 24,
  },
  
  // Stats
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  statGradient: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  statContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statLabel: {
    fontSize: 11,
    color: "#6b7280",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1f2937",
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    justifyContent: "center",
    alignItems: "center",
  },

  // Main Grid
  mainGrid: {
    flexDirection: "column",
    gap: 20,
    marginBottom: 24,
  },
  leftColumn: {
    flex: 1,
  },
  weatherColumn: {
    flex: 1,
  },

  // Chart Card
  chartCard: {
    backgroundColor: "rgba(255, 255, 255,1)",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  chartSubtitle: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 4,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1f2937",
  },
  chartUpdate: {
    fontSize: 11,
    color: "#9ca3af",
  },
  chartContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 150,
    paddingTop: 10,
  },
  barContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  barWrapper: {
    width: "70%",
    height: "100%",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  bar: {
    width: "100%",
    borderRadius: 8,
    minHeight: 20,
  },
  barLabel: {
    fontSize: 10,
    color: "#6b7280",
    marginTop: 8,
  },

  // Weather Card
  weatherCard: {
    backgroundColor: "rgba(255, 255, 255, 1)",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  weatherHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  weatherSubtitle: {
    fontSize: 12,
    color: "#6b7280",
  },
  weatherLocation: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1f2937",
  },
  weatherContent: {
    alignItems: "center",
  },
  temperature: {
    fontSize: 64,
    fontWeight: "800",
    color: "#1f2937",
    marginBottom: 12,
  },
  weatherMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  weatherMetaText: {
    fontSize: 14,
    color: "#6b7280",
  },
  weatherGrid: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
    marginBottom: 16,
  },
  weatherMiniCard: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  weatherMiniLabel: {
    fontSize: 11,
    color: "#6b7280",
    marginBottom: 4,
  },
  weatherMiniValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1f2937",
  },
  weatherDescription: {
    fontSize: 13,
    color: "#6b7280",
    textAlign: "center",
  },
  weatherError: {
    color: "#6b7280",
    textAlign: "center",
    marginTop: 20,
  },

  // Modules
  modulesHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modulesTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1f2937",
  },
  modulesSubtitle: {
    fontSize: 12,
    color: "#6b7280",
  },
  modulesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  moduleCard: {
    width: (width - 56) / 2,
    backgroundColor: "rgba(255, 255, 255, 1)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 1)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  moduleContent: {
    alignItems: "center",
    padding: 16,
  },
  moduleIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  moduleTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1f2937",
    marginBottom: 4,
  },
  moduleDesc: {
    fontSize: 11,
    color: "#6b7280",
    marginBottom: 12,
  },
  moduleButton: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignSelf: "flex-start",
  },
  moduleButtonText: {
    fontSize: 12,
    color: "#1f2937",
    fontWeight: "600",
  },

  // Floating Button
  floatingButton: {
    position: "absolute",
    right: 20,
    bottom: 20,
    alignItems: "center",
    zIndex: 1000,
  },
  floatingGradient: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  floatingLabel: {
    fontSize: 10,
    color: "#6b7280",
    marginTop: 8,
    textAlign: "center",
  },
});
