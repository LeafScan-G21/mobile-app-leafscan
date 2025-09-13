import { Colors } from "@/constants/Colors";
import { Spacing } from "@/constants/Spacing";
import { getUserById } from "@/data/mockData";
import { Post } from "@/types/forum";
import { router } from "expo-router";
import { ArrowDown, ArrowUp, Clock, MessageCircle } from "lucide-react-native";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const author = getUserById(post.author_id);
  const timeAgo = getTimeAgo(post.created_at);

  const handlePress = () => {
    router.push({
      pathname: "/(forum)/post/[id]",
      params: { id: post._id },
    });
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.authorInfo}>
          {author?.profile_picture && (
            <Image
              source={{ uri: author.profile_picture }}
              style={styles.avatar}
            />
          )}
          <View style={styles.authorDetails}>
            <Text style={styles.authorName}>
              {author
                ? `${author.first_name} ${author.last_name}`
                : "Unknown User"}
            </Text>
            <View style={styles.timeContainer}>
              <Clock size={12} color={Colors.textLight} />
              <Text style={styles.time}>{timeAgo}</Text>
            </View>
          </View>
        </View>
      </View>

      <Text style={styles.title}>{post.title}</Text>
      <Text style={styles.content} numberOfLines={3}>
        {post.content}
      </Text>

      {post.image_urls && post.image_urls.length > 0 && (
        <Image source={{ uri: post.image_urls[0] }} style={styles.postImage} />
      )}

      <View style={styles.plantInfo}>
        <View style={styles.plantBadge}>
          <Text style={styles.plantName}>{post.plant_name}</Text>
        </View>
      </View>

      {post.tags && post.tags.length > 0 && (
        <View style={styles.tagsContainer}>
          {post.tags.slice(0, 3).map((tag, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>#{tag}</Text>
            </View>
          ))}
          {post.tags.length > 3 && (
            <Text style={styles.moreTags}>+{post.tags.length - 3} more</Text>
          )}
        </View>
      )}

      <View style={styles.footer}>
        <View style={styles.voteContainer}>
          <TouchableOpacity style={styles.voteButton}>
            <ArrowUp size={18} color={Colors.textSecondary} />
            <Text style={styles.voteText}>{post.upvote_count}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.voteButton}>
            <ArrowDown size={18} color={Colors.textSecondary} />
            <Text style={styles.voteText}>{post.downvote_count}</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.commentContainer}
          onPress={() =>
            router.push({
              pathname: "/(forum)/comments/[id]",
              params: { id: post._id },
            })
          }
          activeOpacity={0.7}
        >
          <MessageCircle size={18} color={Colors.textSecondary} />
          <Text style={styles.commentText}>{post.comment_count} comments</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();

  // Get timezone offset in milliseconds
  const timezoneOffset = now.getTimezoneOffset() * 60 * 1000;

  // Adjust both dates to local timezone
  const localDate = new Date(date.getTime() - timezoneOffset);
  const localNow = new Date(now.getTime() - timezoneOffset);

  const diffInSeconds = Math.floor(
    (localNow.getTime() - localDate.getTime()) / 1000
  );

  if (diffInSeconds < 60) return "just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800)
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return `${Math.floor(diffInSeconds / 604800)}w ago`;
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.sm,
    borderRadius: 16,
    padding: Spacing.md,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 30,
  },
  header: {
    marginBottom: Spacing.sm,
  },
  authorInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: Spacing.sm,
  },
  authorDetails: {
    flex: 1,
  },
  authorName: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 2,
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  time: {
    fontSize: 12,
    color: Colors.textLight,
    marginLeft: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Spacing.sm,
    lineHeight: 22,
  },
  content: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  postImage: {
    width: "100%",
    height: 180,
    borderRadius: 12,
    marginBottom: Spacing.sm,
  },
  plantInfo: {
    marginBottom: Spacing.sm,
  },
  plantBadge: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: 16,
    alignSelf: "flex-start",
  },
  plantName: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.surface,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: Spacing.sm,
  },
  tag: {
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  tagText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: "500",
  },
  moreTags: {
    fontSize: 12,
    color: Colors.textLight,
    alignSelf: "center",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  voteContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  voteButton: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  voteText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: 4,
    fontWeight: "500",
  },
  commentContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  commentText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: 4,
  },
});
