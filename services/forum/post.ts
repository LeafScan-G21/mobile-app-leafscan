import axios from "axios";
//import qs from "qs";
import { PostCreateSchema, PostUpdateSchema } from "@/types/forum";
// eslint-disable-next-line import/no-unresolved
import { FORUM_SERVICE_URL } from "@env";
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
    Alert.alert("Post created successfully!");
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
      params: { user_id: localStorage.getItem("user_id") || "currentUserId" }, // replace with actual user ID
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
      params: { user_id: localStorage.getItem("user_id") || "currentUserId" }, // Replace with actual user ID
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

export const uploadpostImages = async (images: any[]) => {
  const formData = new FormData();

  images.forEach((img, index) => {
    formData.append("images", {
      uri: img.uri,
      type: img.type || "image/jpeg",
      name: img.fileName || `image_${index}.jpg`,
    } as any);
  });

  try {
    const response = await axios.post(`${FORUM_URL}/upload`, formData, {
      withCredentials: true,
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  } catch (error) {
    console.error("Error uploading post images:", error);
    Alert.alert("Failed to upload images");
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
    //#Alert.alert("Images deleted successfully!");
    return response.data;
  } catch (error) {
    console.error("Error deleting post images:", error);
    Alert.alert("Failed to delete images");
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
