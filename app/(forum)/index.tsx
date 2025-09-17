import PostCard from "@/components/forum/PostCard";
import { Colors } from "@/constants/Colors";
import { Spacing } from "@/constants/Spacing";
import {
  getLatestPostCount,
  getLatestPosts,
  searchPosts,
} from "@/services/forum/post";
import { Post } from "@/types/forum";
import { router } from "expo-router";
import { Earth, Leaf, Plus, Search } from "lucide-react-native";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const Header = React.memo(
  ({
    searchQuery,
    onChange,
    onSearch,
    isSearching,
    postsCount,
  }: {
    searchQuery: string;
    onChange: (text: string) => void;
    onSearch: () => void;
    isSearching: boolean;
    postsCount: number;
  }) => {
    return (
      <View style={styles.header}>
        <Text style={styles.title}>
          <Earth color={Colors.primary} /> LeafScan Community
        </Text>
        <Text style={styles.subtitle}>Discover, share, and grow together</Text>

        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Search
              size={20}
              color={Colors.textLight}
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search posts, plants, or tags..."
              value={searchQuery}
              onChangeText={onChange}
              placeholderTextColor={Colors.textSecondary}
              returnKeyType="search"
              onSubmitEditing={onSearch}
              clearButtonMode="while-editing"
              autoCorrect={false}
              autoCapitalize="none"
              spellCheck={false}
            />
          </View>

          <TouchableOpacity style={styles.filterButton} onPress={onSearch}>
            <Search size={22} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {isSearching
              ? `Search Results for '${searchQuery}' (${postsCount})`
              : "Latest Posts"}
          </Text>
          <Leaf size={18} color={Colors.primary} style={styles.sectionIcon} />
        </View>
      </View>
    );
  }
);

Header.displayName = "Header";

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [start, setStartIndex] = useState(0);
  const [end, setEndIndex] = useState(5);
  const postsPerScroll = 5;
  const [totalPosts, setTotalPosts] = useState(20);
  const [endReached, setEndReached] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const getPostsCount = async () => {
      try {
        const countResponse = await getLatestPostCount();
        if (countResponse?.data) setTotalPosts(countResponse?.data);
      } catch (error) {
        console.error("Error fetching post count:", error);
      }
    };
    getPostsCount();
  }, []);

  useEffect(() => {
    if (isSearching) return;
    const fetchPosts = async (start: number, end: number) => {
      if (start >= totalPosts || start >= end || end >= totalPosts) return;
      try {
        setLoadingMore(true);
        const postResponse = await getLatestPosts(start, end);
        if (postResponse?.data) {
          const newPosts: Post[] = postResponse?.data;
          setPosts((prev) => {
            const existingIds = new Set(prev.map((p) => p._id));
            const unique = newPosts.filter((p) => !existingIds.has(p._id));
            return [...prev, ...unique];
          });
        }
      } catch (err) {
        console.error("Error fetching posts:", err);
      } finally {
        setLoadingMore(false);
      }
    };
    fetchPosts(start, end);
  }, [start, end, totalPosts, isSearching]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setStartIndex(0);
    setEndIndex(postsPerScroll);
    setEndReached(false);
    setSearchQuery("");
    setIsSearching(false);

    try {
      const postResponse = await getLatestPosts(0, postsPerScroll);
      if (postResponse?.data) setPosts(postResponse?.data);
    } catch (err) {
      console.error("Error refreshing posts:", err);
    }
    setIsRefreshing(false);
  };

  const loadMorePosts = () => {
    if (loadingMore || isSearching) return;
    if (end >= totalPosts) {
      setEndReached(true);
      return;
    }
    setStartIndex(end + 1);
    setEndIndex(end + postsPerScroll);
  };

  const handleSearch = async () => {
    if (searchQuery.trim() === "") {
      setIsSearching(false);
      handleRefresh();
      return;
    }
    try {
      setIsRefreshing(true);
      setIsSearching(true);
      const searchResponse = await searchPosts(searchQuery, 0, postsPerScroll);
      if (searchResponse?.data) setPosts(searchResponse?.data);
    } catch (err) {
      console.error("Error searching posts:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleSearchTextChange = useCallback(
    (text: string) => {
      setSearchQuery(text);
      if (text.trim() === "" && isSearching) {
        setIsSearching(false);
        handleRefresh();
      }
    },
    [isSearching]
  );

  const renderPost = ({ item }: { item: Post }) => <PostCard post={item} />;

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>No posts found</Text>
      <Text style={styles.emptyText}>
        {isSearching
          ? "Try adjusting your search terms"
          : "Be the first to share your plant journey!"}
      </Text>
    </View>
  );

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading more posts...</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={posts}
        renderItem={renderPost}
        keyExtractor={(item) => item._id}
        ListHeaderComponent={
          <Header
            searchQuery={searchQuery}
            onChange={handleSearchTextChange}
            onSearch={handleSearch}
            isSearching={isSearching}
            postsCount={posts.length}
          />
        }
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
        onEndReached={loadMorePosts}
        onEndReachedThreshold={0.3}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          posts.length === 0 ? styles.emptyList : undefined
        }
      />
      {endReached && (
        <View style={{ alignItems: "center", padding: Spacing.md }}>
          <Text style={{ color: Colors.textSecondary }}>
            You&apos;ve reached the end of the posts.
          </Text>
        </View>
      )}
      <TouchableOpacity
        style={styles.newPostButton}
        onPress={() => router.push("/(forum)/post/new")}
      >
        <Plus size={24} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// ⬅️ keep your existing styles object here

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: Colors.primary,
    marginBottom: 4,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
    textAlign: "center",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 20,
    paddingHorizontal: Spacing.md,
    marginRight: Spacing.sm,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  searchIcon: {
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    height: 46,
    fontSize: 16,
    color: Colors.text,
  },
  filterButton: {
    backgroundColor: Colors.surface,
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
  },
  sectionIcon: {
    marginLeft: 8,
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
    lineHeight: 22,
  },
  emptyList: {
    flexGrow: 1,
  },
  loadingFooter: {
    paddingVertical: Spacing.xl,
    alignItems: "center",
  },
  loadingText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    fontWeight: "500",
  },
  newPostButton: {
    position: "absolute",
    bottom: Spacing.lg,
    right: Spacing.lg,
    backgroundColor: Colors.primary,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
});
