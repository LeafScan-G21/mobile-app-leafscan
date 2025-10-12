import { router } from "expo-router";
 
import { Camera, Cloud, Leaf, MapPin, Stethoscope } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { fetchHistory } from "../../services/history/fetchHistory";

 
// ...existing code...
import {
  Alert,
  Image,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import useGeolocation from "../../hooks/useGeolocation";

import { IMAGE_UPLOAD_SERVICE_URL } from "@env";
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";

export default function HomeScreen() {
  const { location, error: locationError } = useGeolocation();

    // State for recent diagnosis
  const [recentDiagnosis, setRecentDiagnosis] = useState<any | null>(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);

  // TODO: Replace 'user123' with the actual user ID from your auth/user state
  useEffect(() => {
    fetchHistory("user123")
      .then((data: any[]) => {
        if (data && data.length > 0) {
          setRecentDiagnosis(data[0]);
        } else {
          setRecentDiagnosis(null);
        }
      })
      .catch((err: any) => setHistoryError(err.message))
      .finally(() => setHistoryLoading(false));
  }, []);

  const uploadImage = async (uri: string, skipLocation = false) => {
    try {
      // Get file info
      const fileInfo = await FileSystem.getInfoAsync(uri);
      if (!fileInfo.exists) {
        throw new Error("File does not exist");
      }

      // Create FormData
      const formData = new FormData();
      formData.append("file", {
        uri,
        name: "upload.jpg", // or extract from uri
        type: "image/jpeg", // or 'image/png'
      } as any);

      // Optionally add location if available and not skipped
      if (!skipLocation && location) {
        formData.append("latitude", location.latitude.toString());
        formData.append("longitude", location.longitude.toString());
      }

      // Send POST request
      const response = await fetch(
        `${IMAGE_UPLOAD_SERVICE_URL}/api/v1/upload`,
        {
          method: "POST",
          headers: {
            "Content-Type": "multipart/form-data",
          },
          body: formData,
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Upload failed: ${errorText}`);
      }

      const data = await response.json();
      console.log("Upload success:", data);
      // Handle success (show message, update UI, etc.)
    } catch (error) {
      console.error("Upload error:", error);
      // Handle error (show message, etc.)
    }
  };

  //Open Camera and handle permissions
  const [cameraPhoto, setCameraPhoto] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        "Permission Denied",
        "Sorry, we need camera roll permissions to make this work!"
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
      setModalVisible(true);
    }
  };

  //Open Gallery and handle permissions
  const [galleryPhoto, setGalleryPhoto] = useState<string | null>(null);
  const [galleryModalVisible, setGalleryModalVisible] = useState(false);
  const openGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Denied",
        "Sorry, we need gallery permissions to make this work!"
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
      setGalleryModalVisible(true);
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
            onPress={() => {
              if (cameraPhoto) {
                setModalVisible(true);
              } else {
                openCamera();
              }
            }}
          >
            {cameraPhoto && (
              <Image
                source={{ uri: cameraPhoto }}
                style={StyleSheet.absoluteFillObject}
                resizeMode="cover"
              />
            )}
            <View style={styles.actionIconContainer}>
              {!cameraPhoto && (
                <Camera size={32} color="#FFFFFF" strokeWidth={2} />
              )}
            </View>
            <Text style={styles.primaryActionTitle}>Scan Plant</Text>
            <Text style={styles.primaryActionSubtitle}>
              Take a photo to diagnose diseases
            </Text>
          </TouchableOpacity>

          {/* Modal for image preview, retake, upload */}
          <Modal
            visible={modalVisible}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setModalVisible(false)}
          >
            <View
              style={{
                flex: 1,
                backgroundColor: "rgba(0,0,0,0.85)",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              {cameraPhoto && (
                <Image
                  source={{ uri: cameraPhoto }}
                  style={{
                    width: "90%",
                    height: "60%",
                    borderRadius: 16,
                    marginBottom: 24,
                  }}
                  resizeMode="contain"
                />
              )}
              <View style={{ flexDirection: "row", gap: 16 }}>
                <Pressable
                  style={{
                    backgroundColor: "#22C55E",
                    padding: 16,
                    borderRadius: 8,
                    marginRight: 8,
                  }}
                  onPress={() => {
                    setModalVisible(false);
                    openCamera();
                  }}
                >
                  <Text style={{ color: "#fff", fontWeight: "bold" }}>
                    Retake
                  </Text>
                </Pressable>
                <Pressable
                  style={{
                    backgroundColor: "#3B82F6",
                    padding: 16,
                    borderRadius: 8,
                  }}
                  onPress={async () => {
                    if (cameraPhoto) {
                      if (locationError) {
                        Alert.alert(
                          "Location Permission",
                          "We couldn't access your location. You can continue without location, but some features may be limited.",
                          [
                            {
                              text: "Continue",
                              onPress: async () => {
                                await uploadImage(cameraPhoto, true);
                                setModalVisible(false);
                              },
                            },
                            {
                              text: "Cancel",
                              style: "cancel",
                            },
                          ]
                        );
                      } else {
                        await uploadImage(cameraPhoto);
                        setModalVisible(false);
                      }
                    }
                  }}
                >
                  <Text style={{ color: "#fff", fontWeight: "bold" }}>
                    Upload
                  </Text>
                </Pressable>
              </View>
              <Pressable
                onPress={() => setModalVisible(false)}
                style={{ marginTop: 24 }}
              >
                <Text
                  style={{ color: "#fff", textDecorationLine: "underline" }}
                >
                  Close
                </Text>
              </Pressable>
            </View>
          </Modal>

          <TouchableOpacity
            style={[
              styles.primaryAction,
              { backgroundColor: "#3B82F6", marginTop: 8 },
            ]}
            onPress={() => {
              if (galleryPhoto) {
                setGalleryModalVisible(true);
              } else {
                openGallery();
              }
            }}
          >
            {galleryPhoto && (
              <Image
                source={{ uri: galleryPhoto }}
                style={StyleSheet.absoluteFillObject}
                resizeMode="cover"
              />
            )}
            <View style={styles.actionIconContainer}>
              {!galleryPhoto && (
                <Cloud size={32} color="#FFFFFF" strokeWidth={2} />
              )}
            </View>
            <Text style={styles.primaryActionTitle}>Upload from Gallery</Text>
            <Text style={styles.primaryActionSubtitle}>
              Select a photo from your device
            </Text>
          </TouchableOpacity>

          {/* Modal for gallery image preview, retake, upload */}
          <Modal
            visible={galleryModalVisible}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setGalleryModalVisible(false)}
          >
            <View
              style={{
                flex: 1,
                backgroundColor: "rgba(0,0,0,0.85)",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              {galleryPhoto && (
                <Image
                  source={{ uri: galleryPhoto }}
                  style={{
                    width: "90%",
                    height: "60%",
                    borderRadius: 16,
                    marginBottom: 24,
                  }}
                  resizeMode="contain"
                />
              )}
              <View style={{ flexDirection: "row", gap: 16 }}>
                <Pressable
                  style={{
                    backgroundColor: "#3B82F6",
                    padding: 16,
                    borderRadius: 8,
                    marginRight: 8,
                  }}
                  onPress={() => {
                    setGalleryModalVisible(false);
                    openGallery();
                  }}
                >
                  <Text style={{ color: "#fff", fontWeight: "bold" }}>
                    Retake
                  </Text>
                </Pressable>
                <Pressable
                  style={{
                    backgroundColor: "#22C55E",
                    padding: 16,
                    borderRadius: 8,
                  }}
                  onPress={async () => {
                    if (galleryPhoto) {
                      if (locationError) {
                        Alert.alert(
                          "Location Permission",
                          "We couldn't access your location. You can continue without location, but some features may be limited.",
                          [
                            {
                              text: "Continue",
                              onPress: async () => {
                                await uploadImage(galleryPhoto, true);
                                setGalleryModalVisible(false);
                              },
                            },
                            {
                              text: "Cancel",
                              style: "cancel",
                            },
                          ]
                        );
                      } else {
                        await uploadImage(galleryPhoto);
                        setGalleryModalVisible(false);
                      }
                    }
                  }}
                >
                  <Text style={{ color: "#fff", fontWeight: "bold" }}>
                    Upload
                  </Text>
                </Pressable>
              </View>
              <Pressable
                onPress={() => setGalleryModalVisible(false)}
                style={{ marginTop: 24 }}
              >
                <Text
                  style={{ color: "#fff", textDecorationLine: "underline" }}
                >
                  Close
                </Text>
              </Pressable>
            </View>
          </Modal>

          <View style={styles.secondaryActions}>
            <TouchableOpacity
              style={styles.secondaryAction}
              onPress={() => {
                router.push("/(weather)/forecast");
              }}
            >
              <Cloud size={24} color="#3B82F6" strokeWidth={2} />
              <Text style={styles.secondaryActionText}>Weather</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryAction}
              onPress={() => {
                router.push("/(disease)/");
              }}
            >
              <Stethoscope
                size={24}
                color="#22C55E"
                strokeWidth={2}
              ></Stethoscope>
              <Text style={styles.secondaryActionText}>Disease Database</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Diagnoses</Text>
          {historyLoading ? (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderText}>Loading...</Text>
            </View>
          ) : historyError ? (
            <View style={styles.placeholder}>
              <Text style={[styles.placeholderText, { color: '#ef4444' }]}>{historyError}</Text>
            </View>
          ) : recentDiagnosis ? (
            <View style={styles.placeholder}>
              {/* Customize the fields below based on your history item structure */}
              <Text style={[styles.placeholderText, { fontWeight: 'bold', fontSize: 16 }]}>Plant: {recentDiagnosis.plantName || 'Unknown'}</Text>
              <Text style={styles.placeholderText}>Diagnosis: {recentDiagnosis.diagnosis || 'N/A'}</Text>
              <Text style={styles.placeholderText}>Date: {recentDiagnosis.date || 'N/A'}</Text>
              {/* Add more fields as needed */}
              <Pressable
                style={{ marginTop: 16, alignSelf: 'center', padding: 8, backgroundColor: '#22C55E', borderRadius: 6 }}
                onPress={() => router.push('/(history)/UserHistoryScreen')}
              >
                <Text style={{ color: '#fff', fontWeight: 'bold' }}>See More</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderText}>
                No diagnoses yet. Start by scanning your first plant!
              </Text>
            </View>
          )}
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
