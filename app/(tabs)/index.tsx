import { router } from "expo-router";
import { Camera, Cloud, Leaf, MapPin } from "lucide-react-native";
import React, { useState } from "react";
import {
  Alert, 
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { launchCamera, launchImageLibrary } from "react-native-image-picker";
import * as ImagePicker from 'expo-image-picker';

export default function HomeScreen() {

    // const openCamera = () => {
    // launchCamera({ mediaType: "photo" }, (response) => {
    //   if (response.didCancel) {
    //     console.log("User cancelled camera");
    //   } else if (response.errorCode) {
    //     Alert.alert("Error", response.errorMessage);
    //   } else if (response.assets && response.assets.length > 0) {
    //     console.log("Captured Image:", response.assets[0].uri);
    //   } else {
    //     Alert.alert("Error", "No image captured.");
    //   }
    // });
    // };

    //Open Camera and handle permissions
    const [cameraPhoto, setCameraPhoto] = useState<string | null>(null);
    const openCamera = async () => {
     
    const { status } = await ImagePicker.requestCameraPermissionsAsync();

     
    if (status !== 'granted') {
      Alert.alert(
        'Permission Denied',
        'Sorry, we need camera roll permissions to make this work!',
      );
      return;
    }

     
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,  
      quality: 1,
    });

     
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setCameraPhoto(result.assets[0].uri);
    }
  };


    //Open Gallery and handle permissions
  const [galleryPhoto, setGalleryPhoto] = useState<string | null>(null);
  const openGallery = async () => {
    
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    
    if (status !== 'granted') {
      Alert.alert(
        'Permission Denied',
        'Sorry, we need gallery permissions to make this work!',
      );
      return;
    }

     
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });
 
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setGalleryPhoto(result.assets[0].uri);
    }
  };

  return (

    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Leaf size={28} color="#22C55E" strokeWidth={2} />
            <Text style={styles.title}>LeafScan</Text>
          </View>
          <Text style={styles.subtitle}>Diagnose your plants instantly</Text>
        </View>

        

        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.primaryAction}
            onPress={openCamera}
          >
            <View style={styles.actionIconContainer}>
              <Camera size={32} color="#FFFFFF" strokeWidth={2} />
            </View>
            <Text style={styles.primaryActionTitle}>Scan Plant</Text>
            <Text style={styles.primaryActionSubtitle}>
              Take a photo to diagnose diseases
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.primaryAction, { backgroundColor: '#3B82F6', marginTop: 8 }]}
            onPress={openGallery}
          >
            <View style={styles.actionIconContainer}>
              <Cloud size={32} color="#FFFFFF" strokeWidth={2} />
            </View>
            <Text style={styles.primaryActionTitle}>Upload from Gallery</Text>
            <Text style={styles.primaryActionSubtitle}>
              Select a photo from your device
            </Text>
          </TouchableOpacity>

          <View style={styles.secondaryActions}>
            <TouchableOpacity style={styles.secondaryAction}>
              <MapPin size={24} color="#22C55E" strokeWidth={2} />
              <Text style={styles.secondaryActionText}>My Location</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryAction}
              onPress={() => {
                router.push("/(weather)/forecast");
              }}
            >
              <Cloud size={24} color="#3B82F6" strokeWidth={2} />
              <Text style={styles.secondaryActionText}>Weather</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Diagnoses</Text>
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>
              No diagnoses yet. Start by scanning your first plant!
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Plant Care Tips</Text>
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>
              Personalized tips will appear here based on your location and
              weather
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },
  header: {
    marginBottom: 32,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1F2937",
    marginLeft: 12,
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
  },
  quickActions: {
    marginBottom: 32,
  },
  primaryAction: {
    backgroundColor: "#22C55E",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#22C55E",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  actionIconContainer: {
    width: 64,
    height: 64,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  primaryActionTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  primaryActionSubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
    textAlign: "center",
  },
  secondaryActions: {
    flexDirection: "row",
    gap: 12,
  },
  secondaryAction: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  secondaryActionText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#1F2937",
    marginTop: 8,
    textAlign: "center",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 12,
  },
  placeholder: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  placeholderText: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 20,
  },
});
