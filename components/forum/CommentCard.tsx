import { Colors } from "@/constants/Colors";
import { Spacing } from "@/constants/Spacing";
import { getUserById } from "@/data/mockData";
import { deleteComment } from "@/services/forum/comment";
import {
  addCommentVote,
  hasVotedOnComment,
  removeCommentVote,
  toggleCommentVote,
} from "@/services/forum/vote";
import { Comment } from "@/types/forum";
import { ArrowDown, ArrowUp, Clock, Edit3, Trash2 } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import DeleteCommentModal from "./modals/DeleteComment";
import EditCommentModal from "./modals/EditComment";

function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const localDate = new Date(
    date.toLocaleString("en-US", { timeZone: userTimeZone })
  );
  const now = new Date();
  const diffInSeconds = Math.floor(
    (now.getTime() - localDate.getTime()) / 1000
  );

  if (diffInSeconds < 60) return "just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800)
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return `${Math.floor(diffInSeconds / 604800)}w ago`;
}

const currUserId = "testUser"; // Replace with actual current user ID logic

const CommentCard = ({
  item,
  onEdit,
  onDelete,
  onVote,
}: {
  item: Comment;
  onEdit: (id: string, content: string) => void;
  onDelete: (id: string) => void;
  onVote: (commentId: string, oldVoteType: number, newVoteType: number) => void;
}) => {
  const author = getUserById(item.author_id);
  const timeAgo = getTimeAgo(item.created_at);
  const [hasVotedComment, setHasVotedComment] = useState(false);
  const [commentVoteType, setCommentVoteType] = useState(0);

  useEffect(() => {
    const fetchVoteStatus = async () => {
      try {
        const res = await hasVotedOnComment(item._id);
        if (res?.errors) {
          console.error("Error fetching vote status:", res?.errors);
          return;
        }
        setHasVotedComment(res.data.voted);
        setCommentVoteType(res.data.type);
      } catch (err) {
        console.error("Error fetching vote status:", err);
      }
    };
    fetchVoteStatus();
  }, [item._id]);

  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<"edit" | "delete" | null>(null);

  const handleModalOpen = (selectedMode: "edit" | "delete") => {
    setMode(selectedMode);
    setModalOpen(true);
  };

  const handleDeletion = async () => {
    try {
      const deleteResponse = await deleteComment(item._id);
      if (deleteResponse?.errors) {
        console.error("Error deleting comment:", deleteResponse?.errors);
        Alert.alert("Failed to delete comment. Please try again.");
        return;
      }
      onDelete(item._id);
      setModalOpen(false);
    } catch (error) {
      console.error("Error deleting comment:", error);
      Alert.alert("Feiled to delete comment. Please try again.");
    }
  };

  const handleCommentVote = (
    comment_id: string,
    hasVotedComment: boolean,
    vote_type?: number
  ) => {
    if (!hasVotedComment) {
      //console.log("Adding comment vote:", comment_id, vote_type);
      addCommentVote(comment_id, vote_type!)
        .then((response) => {
          if (response?.errors) {
            console.error("Error voting on comment:", response?.errors);
          } else {
            onVote(comment_id, vote_type === 1 ? 0 : 1, vote_type!);
          }
        })
        .catch((error) => {
          console.error("Error handling comment vote:", error);
        });
    } else {
      //console.log("Removing comment vote:", comment_id, vote_type);
      removeCommentVote(comment_id)
        .then((response) => {
          if (response?.errors) {
            console.error("Error removing comment vote:", response?.errors);
          } else {
            onVote(comment_id, commentVoteType, commentVoteType);
          }
        })
        .catch((error) => {
          console.error("Error handling remove comment vote:", error);
        });
    }
  };
  const handleToggleCommentVote = async (
    comment_id: string,
    oldVoteType: number
  ) => {
    try {
      const toggleVoteData = await toggleCommentVote(comment_id);
      if (toggleVoteData?.errors) {
        console.error("Error toggling comment vote:", toggleVoteData?.errors);
      } else {
        onVote(comment_id, oldVoteType, oldVoteType === 1 ? 0 : 1);
      }
    } catch (error) {
      console.error("Error toggling comment vote:", error);
    }
  };

  if (modalOpen) {
    if (mode === "edit") {
      return (
        <EditCommentModal
          commentId={item._id}
          content={item.content}
          visible={modalOpen}
          onClose={() => setModalOpen(false)}
          onSuccess={onEdit}
        />
      );
    } else if (mode === "delete") {
      return (
        <DeleteCommentModal
          commentId={item._id}
          visible={modalOpen}
          onClose={() => setModalOpen(false)}
          onConfirm={handleDeletion}
        />
      );
    }
  }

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
          onPress={() => {
            if (hasVotedComment && commentVoteType === 0) {
              handleToggleCommentVote(item._id, commentVoteType);
              setHasVotedComment(true);
              setCommentVoteType(1);
            } else {
              handleCommentVote(item._id, hasVotedComment, 1);
              setCommentVoteType(hasVotedComment ? 0 : 1);
              setHasVotedComment(!hasVotedComment);
            }
          }}
        >
          <ArrowUp size={16} color={Colors.textSecondary} />
          <Text style={styles.commentVoteText}>{item.upvote_count}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.commentVoteButton}
          activeOpacity={0.7}
          onPress={() => {
            if (hasVotedComment && commentVoteType === 1) {
              handleToggleCommentVote(item._id, commentVoteType);
              setCommentVoteType(0);
              setHasVotedComment(true);
            } else {
              handleCommentVote(item._id, hasVotedComment, 0);
              setCommentVoteType(hasVotedComment ? 1 : 0);
              setHasVotedComment(!hasVotedComment);
            }
          }}
        >
          <ArrowDown size={16} color={Colors.textSecondary} />
          <Text style={styles.commentVoteText}>{item.downvote_count}</Text>
        </TouchableOpacity>
        {currUserId === item.author_id && (
          <View>
            <TouchableOpacity
              style={styles.commentActionButton}
              activeOpacity={0.7}
              onPress={() => handleModalOpen("edit")}
            >
              <Edit3 size={16} color={Colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.commentActionButton}
              activeOpacity={0.7}
              onPress={() => handleModalOpen("delete")}
            >
              <Trash2 size={16} color={Colors.error || Colors.textSecondary} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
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
  commentActionButton: {
    marginLeft: Spacing.md,
  },
  commentActionText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: "600",
  },
});
export default CommentCard;
