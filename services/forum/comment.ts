// eslint-disable-next-line import/no-unresolved
import axios from "axios";

const FORUM_URL = "http://10.239.65.198:8003";

export const addComment = async (commentData: string) => {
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
    throw error;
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
      params: { user_id: localStorage.getItem("user_id") || "currentUserId" }, // replace with actual user ID
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error deleting comment:", error);
    throw error;
  }
};

export const updateComment = async (commentId: string, content: string) => {
  try {
    const response = await axios.put(
      `${FORUM_URL}/comment/${commentId}`,
      { content },
      {
        params: { user_id: localStorage.getItem("user_id") || "currentUserId" }, // replace with actual user ID
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error updating comment:", error);
    throw error;
  }
};