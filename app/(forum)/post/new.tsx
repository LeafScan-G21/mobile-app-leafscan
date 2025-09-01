import { Colors } from "@/constants/Colors";
import { Spacing } from "@/constants/Spacing";
import { createPost } from "@/services/forum/post";
import { PostCreateSchema } from "@/types/forum";
import { router } from "expo-router";
import {
    Camera,
    Edit3,
    FileText,
    Leaf,
    Send,
    Tag,
    X,
} from "lucide-react-native";
import React, { useRef, useState } from "react";
import {
    Alert,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function CreatePostPage() {
  const inputRef = useRef<TextInput>(null);
  const [newPost, setNewPost] = useState<PostCreateSchema>({
    title: "",
    content: "",
    plant_name: "General",
    tags: [],
    image_urls: [],
    author_id: "",
  });
  const [tag, setTag] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const resetForm = () => {
    setNewPost({
      title: "",
      content: "",
      plant_name: "",
      tags: [],
      image_urls: [],
      author_id: "",
    });
  };

  const filterEmptyTags = () => {
    setNewPost((prev) => ({
      ...prev,
      tags: prev.tags?.filter((tag) => tag.trim() !== "" && tag.length > 0),
    }));
  };

  const handleSubmit = async () => {
    if (
      !newPost.title.trim() ||
      !newPost.content.trim() ||
      !newPost.plant_name.trim()
    ) {
      Alert.alert(
        "Required Fields",
        "Please fill in the title, content, and plant name."
      );
      return;
    }

    setIsSubmitting(true);
    filterEmptyTags();
    console.log("Submitting post:", newPost);

    const postResponse = await createPost(newPost);

    if (postResponse.errors) {
      console.error("Error creating post:", postResponse.errors);
      Alert.alert(
        "Submission Error",
        "There was an error submitting your post. Please try again."
      );
      setIsSubmitting(false);
    }
    if (postResponse.data) {
      Alert.alert("Success", "Your post has been created successfully!", [
        {
          text: "OK",
          onPress: () => {
            router.replace({
              pathname: "/(forum)/post/[id]",
              params: { id: postResponse.data._id },
            });
          },
        },
      ]);

      resetForm();
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoid}
      >
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Create New Post</Text>
            <Text style={styles.subtitle}>
              Share your plant journey with the community
            </Text>
          </View>

          <View style={styles.form}>
            {/* Title */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Post Title *</Text>
              <View style={styles.inputWithIcon}>
                <Edit3
                  size={20}
                  color={Colors.primary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[styles.input, styles.inputWithIconText]}
                  placeholder="What's on your mind about plants?"
                  value={newPost.title}
                  onChangeText={(text) =>
                    setNewPost((prev) => ({ ...prev, title: text }))
                  }
                  placeholderTextColor={Colors.textLight}
                  maxLength={100}
                />
              </View>
              <Text style={styles.charCount}>{newPost.title.length}/100</Text>
            </View>

            {/* Plant Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Plant Name *</Text>
              <View style={styles.inputWithIcon}>
                <Leaf
                  size={20}
                  color={Colors.primary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[styles.input, styles.inputWithIconText]}
                  placeholder="e.g., Monstera Deliciosa, Snake Plant"
                  value={newPost.plant_name}
                  onChangeText={(text) =>
                    setNewPost((prev) => ({ ...prev, plant_name: text }))
                  }
                  placeholderTextColor={Colors.textLight}
                  maxLength={50}
                />
              </View>
              <Text style={styles.charCount}>
                {newPost.plant_name.length}/50
              </Text>
            </View>

            {/* Content */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Content *</Text>
              <View style={styles.inputWithIcon}>
                <FileText
                  size={20}
                  color={Colors.primary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[
                    styles.input,
                    styles.textArea,
                    styles.inputWithIconText,
                  ]}
                  placeholder="Share your experience, ask questions, or provide tips about your plant..."
                  value={newPost.content}
                  onChangeText={(text) =>
                    setNewPost((prev) => ({ ...prev, content: text }))
                  }
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                  placeholderTextColor={Colors.textLight}
                  maxLength={1000}
                />
              </View>
              <Text style={styles.charCount}>
                {newPost.content.length}/1000
              </Text>
            </View>

            {/* Tags */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Tags (Optional)</Text>
              <View style={styles.inputWithIcon}>
                <Tag
                  size={20}
                  color={Colors.primary}
                  style={styles.inputIcon}
                />
                <TextInput
                  ref={inputRef}
                  style={[styles.input, styles.inputWithIconText]}
                  placeholder="help, care, propagation, beginner (comma separated)"
                  value={tag}
                  onChangeText={(text) => {
                    setTag(text);
                  }}
                  onKeyPress={(e) => {
                    if (
                      e.nativeEvent.key === "Enter" ||
                      e.nativeEvent.key === ","
                    ) {
                      if (tag.trim().length > 0) {
                        setNewPost((prev) => ({
                          ...prev,
                          tags: prev.tags
                            ? [...prev.tags, tag.trim()]
                            : [tag.trim()],
                        }));
                        setTag("");
                      }
                      inputRef.current?.blur();
                      setTimeout(() => {
                        inputRef.current?.focus();
                      }, 10);
                    }
                  }}
                  placeholderTextColor={Colors.textLight}
                  maxLength={100}
                />
                <FlatList
                  data={newPost.tags}
                  horizontal
                  style={styles.tagList}
                  keyExtractor={(item, index) => index.toString()}
                  renderItem={({ item }) => (
                    <View style={styles.tag}>
                      <Text style={{ color: Colors.surface }}>{item}</Text>
                      <X
                        size={14}
                        color={Colors.surface}
                        style={{ marginLeft: Spacing.xs }}
                        onPress={() =>
                          setNewPost((prev) => ({
                            ...prev,
                            tags: prev.tags?.filter(
                              (t) => t.toLowerCase() !== item.toLowerCase()
                            ),
                          }))
                        }
                      />
                    </View>
                  )}
                />
              </View>
              <Text style={styles.helper}>
                Add tags to help others find your post. Separate with commas.
              </Text>
            </View>

            {/* Photo upload */}
            <TouchableOpacity style={styles.photoButton} activeOpacity={0.7}>
              <Camera size={22} color={Colors.primary} />
              <Text style={styles.photoButtonText}>
                Add Photos (Coming Soon) - Visit Web version for Image Upload
              </Text>
            </TouchableOpacity>

            {/* Submit */}
            <TouchableOpacity
              style={[
                styles.submitButton,
                isSubmitting && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={isSubmitting}
              activeOpacity={0.8}
            >
              <Send
                size={20}
                color={Colors.surface}
                style={styles.submitIcon}
              />
              <Text style={styles.submitButtonText}>
                {isSubmitting ? "Publishing..." : "Publish Post"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.primary,
    marginBottom: 4,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  form: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
    paddingTop: Spacing.lg,
  },
  inputGroup: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: 16,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  inputWithIcon: {
    position: "relative",
    justifyContent: "center",
  },
  inputWithIconText: {
    paddingLeft: 44,
  },
  inputIcon: {
    position: "absolute",
    left: 14,
    top: 16,
    zIndex: 1,
  },
  textArea: {
    height: 140,
    paddingTop: Spacing.md,
  },
  charCount: {
    fontSize: 12,
    color: Colors.textLight,
    textAlign: "right",
    marginTop: 4,
  },
  helper: {
    fontSize: 13,
    color: Colors.textLight,
    marginTop: 4,
    lineHeight: 18,
  },
  photoButton: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xl,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: "dashed",
  },
  photoButtonText: {
    fontSize: 15,
    color: Colors.primary,
    fontWeight: "600",
    marginLeft: Spacing.sm,
  },
  submitButton: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  submitButtonDisabled: {
    backgroundColor: Colors.textLight,
    shadowOpacity: 0,
    elevation: 0,
  },
  submitIcon: {
    marginRight: Spacing.sm,
  },
  submitButtonText: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.surface,
  },
  tagList: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: Spacing.sm,
  },
  tag: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginRight: Spacing.sm,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
  },
});