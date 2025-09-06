import axios from "axios";
//import qs from "qs";
import { PostCreateSchema, PostUpdateSchema } from "@/types/forum";
// eslint-disable-next-line import/no-unresolved
import { FORUM_SERVICE_URL } from "@env";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { Alert } from "react-native";

const FORUM_URL = FORUM_SERVICE_URL;

export const getLatestPosts = async (start: number, limit: number) => {
  try {
    const response = await axios.get(`${FORUM_URL}/post/latest`, {
      params: { start, limit },
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    console.log(response);
    return response.data;
  } catch (error) {
    console.error("Error fetching latest posts:", error);
    // throw error;
  }
};

export const getLatestPostCount = async () => {
  try {
    const response = await axios.get(`${FORUM_URL}/post/latest/count`, {
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching latest post count:", error);
    //throw error;
  }
};

export const createPost = async (postData: PostCreateSchema) => {
  try {
    const response = await axios.post(`${FORUM_URL}/post`, postData, {
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    //Alert.alert("Post created successfully!");
    return response.data;
  } catch (error) {
    console.error("Error creating post:", error);
    Alert.alert("Failed to create post");
    //throw error;
  }
};

export const getPostById = async (postId: string) => {
  try {
    const response = await axios.get(`${FORUM_URL}/post/${postId}`, {
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching post by ID:", error);
    Alert.alert("Failed to fetch post");
    //throw error;
  }
};

export const updatePost = async (
  postId: string,
  postData: PostUpdateSchema
) => {
  try {
    const response = await axios.put(`${FORUM_URL}/post/${postId}`, postData, {
      params: {
        user_id: (await AsyncStorage.getItem("user_id")) || "testUser",
      }, // replace with actual user ID
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    Alert.alert("Post updated successfully!");
    return response.data;
  } catch (error) {
    console.error("Error updating post:", error);
    Alert.alert("Failed to update post");
    // throw error;
  }
};

export const deletePost = async (postId: string) => {
  try {
    const response = await axios.delete(`${FORUM_URL}/post/${postId}`, {
      params: {
        user_id: (await AsyncStorage.getItem("user_id")) || "testUser",
      }, // Replace with actual user ID
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    Alert.alert("Post deleted successfully!");
    return response.data;
  } catch (error) {
    console.error("Error deleting post:", error);
    Alert.alert("Failed to delete post");
    //throw error;
  }
};

const CLOUD_NAME = "djmfdtg9m";
const UPLOAD_PRESET = "leafscan-mobile";

export const uploadPostImages = async (
  images: ImagePicker.ImagePickerAsset[]
) => {
  if (!images || images.length === 0) return null;

  try {
    const uploadedUrls: string[] = [];

    for (let i = 0; i < images.length; i++) {
      const img = images[i];

      // Convert local file URI to blob
      const response = await fetch(img.uri);
      const blob = await response.blob();

      // Prepare form data
      const formData = new FormData();
      formData.append("file", blob);
      formData.append("upload_preset", UPLOAD_PRESET);

      // POST to Cloudinary
      const cloudResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await cloudResponse.json();

      if (!cloudResponse.ok) {
        console.error("Cloudinary upload failed:", data);
        Alert.alert("Upload failed", data?.error?.message || "Unknown error");
        return null;
      }

      uploadedUrls.push(data.secure_url);
    }

    console.log("Cloudinary Upload Success:", uploadedUrls);
    return uploadedUrls;
  } catch (error: any) {
    console.error("Error uploading images to Cloudinary:", error);
    Alert.alert("Upload failed", error.message || "Unknown error");
    return null;
  }
};

export const deletePostImages = async (image_urls: string[]) => {
  try {
    const response = await axios.delete(`${FORUM_URL}/upload`, {
      data: { image_urls },
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    //Alert.alert("Images deleted successfully!");
    return response.data;
  } catch (error) {
    console.error("Error deleting post images:", error);
    Alert.alert("Failed to delete images");
    //throw error;
  }
};

export const searchPosts = async (
  query: string,
  start: number,
  limit: number
) => {
  try {
    const response = await axios.get(`${FORUM_URL}/post/filter`, {
      params: { query, start, limit },
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error searching posts:", error);
    Alert.alert("Failed to search posts");
    //throw error;
  }
};

export const getSearchPostCount = async (query: string) => {
  try {
    const response = await axios.get(`${FORUM_URL}/post/filter/count`, {
      params: { query },
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching search post count:", error);
    Alert.alert("Failed to fetch search post count");
    //throw error;
  }
};

export const deepSearchPosts = async (
  query: string,
  start: number,
  limit: number
) => {
  try {
    const response = await axios.get(`${FORUM_URL}/post/search`, {
      params: { query, start, limit },
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error deep searching posts:", error);
    Alert.alert("Failed to deep search posts");
    //throw error;
  }
};

export const getDeepSearchPostCount = async (query: string) => {
  try {
    const response = await axios.get(`${FORUM_URL}/post/search/count`, {
      params: { query },
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching deep search post count:", error);
    Alert.alert("Failed to fetch deep search post count");
    //throw error;
  }
};

export const getRelatedPosts = async (tags: string[], plant_name: string) => {
  try {
    const response = await axios.get(`${FORUM_URL}/post/related`, {
      params: { tags: tags.toString(), plant_name },

      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching related posts:", error);
    Alert.alert("Failed to fetch related posts");
    //throw error;
  }
};
