/* eslint-disable import/no-unresolved */
import { CommentCreateSchema } from "@/types/forum";
import { FORUM_SERVICE_URL } from "@env";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
const FORUM_URL = FORUM_SERVICE_URL;

console.log("Forum Service URL:", FORUM_URL);

export const addComment = async (commentData: CommentCreateSchema) => {
  try {
    const response = await axios.post(`${FORUM_URL}/comment`, commentData, {
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error adding comment:", error);
    //throw error;
  }
};

export const getCommentsByPostId = async (postId: string) => {
  try {
    const response = await axios.get(`${FORUM_URL}/comment/${postId}`, {
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching comments by post ID:", error);
  }
};

export const deleteComment = async (commentId: string) => {
  try {
    const response = await axios.delete(`${FORUM_URL}/comment/${commentId}`, {
      params: {
        user_id: (await AsyncStorage.getItem("user_id")) || "testUser",
      }, // replace with actual user ID
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error deleting comment:", error);
    //throw error;
  }
};

export const updateComment = async (commentId: string, content: string) => {
  try {
    const response = await axios.put(
      `${FORUM_URL}/comment/${commentId}`,
      { content },
      {
        params: {
          user_id: (await AsyncStorage.getItem("user_id")) || "testUser",
        }, // replace with actual user ID
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error updating comment:", error);
    //throw error;
  }
};
