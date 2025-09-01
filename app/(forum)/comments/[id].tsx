import { Colors } from "@/constants/Colors";
import { Spacing } from "@/constants/Spacing";
import { getUserById } from "@/data/mockData";
import { getCommentsByPostId } from "@/services/forum/comment";
import { getPostById } from "@/services/forum/post";
import { Comment, Post } from "@/types/forum";
import { router, useLocalSearchParams } from "expo-router";
import {
    ArrowDown,
    ArrowLeft,
    ArrowUp,
    Clock,
    Send,
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function CommentsPage() {
  const { id } = useLocalSearchParams();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async (postId: string) => {
      try {
        setLoading(true);
        const PostResponse = await getPostById(postId);
        if (PostResponse.errors) {
          console.error("Failed to fetch post:", PostResponse.errors);
        }
        if (PostResponse.data) {
          setPost(PostResponse.data);
        }
      } catch (error) {
        console.error("Error fetching post:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPost(id as string);

    const fetchComments = async (postId: string) => {
      try {
        setLoading(true);
        const commentsResponse = await getCommentsByPostId(postId);
        if (commentsResponse.errors) {
          console.error("Failed to fetch comments:", commentsResponse.errors);
        }
        if (commentsResponse.data) {
          setComments(commentsResponse.data);
        }
      } catch (error) {
        console.error("Error fetching comments:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchComments(id as string);
  }, [id]);

  const handleSubmitComment = async () => {
    if (!newComment.trim()) {
      Alert.alert("Empty Comment", "Please write something before posting.");
      return;
    }

    setIsSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      const comment: Comment = {
        _id: `new-${Date.now()}`,
        post_id: post!._id,
        author_id: "1", // Current user
        content: newComment.trim(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        upvote_count: 0,
        downvote_count: 0,
      };

      setComments((prev) => [...prev, comment]);
      setNewComment("");
      setIsSubmitting(false);

      // Update post comment count
      if (post) {
        setPost((prev) =>
          prev ? { ...prev, comment_count: prev.comment_count + 1 } : null
        );
      }
    }, 1000);
  };

  const renderComment = ({ item }: { item: Comment }) => {
    const author = getUserById(item.author_id);
    const timeAgo = getTimeAgo(item.created_at);

    return (
      <View style={styles.commentCard}>
        <View style={styles.commentHeader}>
          <View style={styles.commentAuthor}>
            {author?.profile_picture && (
              <Image
                source={{ uri: author.profile_picture }}
                style={styles.commentAvatar}
              />
            )}
            <View style={styles.commentAuthorInfo}>
              <Text style={styles.commentAuthorName}>
                {author
                  ? `${author.first_name} ${author.last_name}`
                  : "Unknown User"}
              </Text>
              <View style={styles.commentTimeContainer}>
                <Clock size={12} color={Colors.textLight} />
                <Text style={styles.commentTime}>{timeAgo}</Text>
              </View>
            </View>
          </View>
        </View>

        <Text style={styles.commentContent}>{item.content}</Text>

        <View style={styles.commentActions}>
          <TouchableOpacity
            style={styles.commentVoteButton}
            activeOpacity={0.7}
          >
            <ArrowUp size={16} color={Colors.textSecondary} />
            <Text style={styles.commentVoteText}>{item.upvote_count}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.commentVoteButton}
            activeOpacity={0.7}
          >
            <ArrowDown size={16} color={Colors.textSecondary} />
            <Text style={styles.commentVoteText}>{item.downvote_count}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderHeader = () => (
    <View style={styles.postSummary}>
      <Text style={styles.postTitle}>{post?.title}</Text>
      <Text style={styles.postPlant}>{post?.plant_name}</Text>
      <Text style={styles.commentsCount}>{comments.length} Comments</Text>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>No comments yet</Text>
      <Text style={styles.emptyText}>Be the first to share your thoughts!</Text>
    </View>
  );

  if (!post && !loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Post not found</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backLink}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoid}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <ArrowLeft size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Comments</Text>
          <View style={styles.headerSpacer} />
        </View>

        <FlatList
          data={comments}
          renderItem={renderComment}
          keyExtractor={(item) => item._id}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmpty}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={
            comments.length === 0 ? styles.emptyList : styles.commentsList
          }
        />

        <View style={styles.commentInputContainer}>
          <TextInput
            style={styles.commentInput}
            placeholder="Share your thoughts..."
            value={newComment}
            onChangeText={setNewComment}
            multiline
            maxLength={500}
            placeholderTextColor={Colors.textLight}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!newComment.trim() || isSubmitting) && styles.sendButtonDisabled,
            ]}
            onPress={handleSubmitComment}
            disabled={!newComment.trim() || isSubmitting}
            activeOpacity={0.7}
          >
            <Send size={20} color={Colors.surface} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800)
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return `${Math.floor(diffInSeconds / 604800)}w ago`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardAvoid: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
  },
  headerSpacer: {
    width: 40,
  },
  postSummary: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  postTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  postPlant: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: "600",
    marginBottom: Spacing.sm,
  },
  commentsCount: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  commentsList: {
    paddingBottom: Spacing.md,
  },
  commentCard: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.xs,
    padding: Spacing.md,
    borderRadius: 12,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  commentHeader: {
    marginBottom: Spacing.sm,
  },
  commentAuthor: {
    flexDirection: "row",
    alignItems: "center",
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: Spacing.sm,
  },
  commentAuthorInfo: {
    flex: 1,
  },
  commentAuthorName: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 2,
  },
  commentTimeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  commentTime: {
    fontSize: 12,
    color: Colors.textLight,
    marginLeft: 4,
  },
  commentContent: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  commentActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  commentVoteButton: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  commentVoteText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginLeft: 4,
    fontWeight: "500",
  },
  commentInputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  commentInput: {
    flex: 1,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 20,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 16,
    color: Colors.text,
    maxHeight: 100,
    marginRight: Spacing.sm,
  },
  sendButton: {
    backgroundColor: Colors.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  sendButtonDisabled: {
    backgroundColor: Colors.textLight,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  emptyList: {
    flexGrow: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  errorText: {
    fontSize: 24,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  backLink: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: "600",
  },
});