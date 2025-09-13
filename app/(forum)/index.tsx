import HomeButton from "@/components/forum/ForumFooter";
import PostCard from "@/components/forum/PostCard";
import { Colors } from "@/constants/Colors";
import { Spacing } from "@/constants/Spacing";
import {
  getLatestPostCount,
  getLatestPosts,
  getSearchPostCount,
  searchPosts,
} from "@/services/forum/post";
import { Post } from "@/types/forum";
import { Earth, Leaf, Search } from "lucide-react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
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

/* ---------------- Header (memoized) ---------------- */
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

        {postsCount > 0 && (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {isSearching
                ? `Search Results for '${searchQuery}' (${postsCount})`
                : "Latest Posts"}
            </Text>
            <Leaf size={18} color={Colors.primary} style={styles.sectionIcon} />
          </View>
        )}
      </View>
    );
  }
);

Header.displayName = "Header";

/* ---------------- HomePage ---------------- */
export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const postsPerScroll = 5;
  const [start, setStart] = useState(0);
  const [limit, setLimit] = useState(postsPerScroll);

  const [totalPosts, setTotalPosts] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const fetchIdRef = useRef(0);
  const countDebounceRef = useRef<number | null>(null);

  useEffect(() => {
    if (countDebounceRef.current) {
      clearTimeout(countDebounceRef.current);
    }

    countDebounceRef.current = window.setTimeout(async () => {
      try {
        if (isSearching && searchQuery.trim() !== "") {
          const resp = await getSearchPostCount(searchQuery.trim());
          if (resp?.data !== undefined) setTotalPosts(resp.data);
          else setTotalPosts(0);
        } else {
          const resp = await getLatestPostCount();
          if (resp?.data !== undefined) setTotalPosts(resp.data);
          else setTotalPosts(0);
        }
      } catch (err) {
        console.error("Error fetching post count:", err);
      }
    }, 1000);

    return () => {
      if (countDebounceRef.current) {
        clearTimeout(countDebounceRef.current);
      }
    };
  }, [isSearching, searchQuery]);

  const fetchPosts = useCallback(
    async (
      s: number,
      lim: number,
      options?: { replace?: boolean; triggeredByRefresh?: boolean }
    ) => {
      const myFetchId = ++fetchIdRef.current; // token to prevent race conditions
      if (s >= totalPosts && totalPosts !== 0) {
        // nothing to fetch
        setHasMore(false);
        return [];
      }

      const safeLimit = Math.max(
        0,
        Math.min(lim, Math.max(0, totalPosts - s || lim))
      );
      if (safeLimit <= 0 && totalPosts !== 0) {
        setHasMore(false);
        return [];
      }

      try {
        if (!options?.replace) setLoadingMore(true);
        const resp =
          isSearching && searchQuery.trim() !== ""
            ? await searchPosts(searchQuery.trim(), s, safeLimit)
            : await getLatestPosts(s, safeLimit);

        if (myFetchId !== fetchIdRef.current) {
          return [];
        }

        const fetched: Post[] = resp?.data ?? [];

        setPosts((prev) => {
          if (options?.replace) {
            return fetched;
          }
          const existing = new Set(prev.map((p) => p._id));
          const unique = fetched.filter((p) => !existing.has(p._id));
          return [...prev, ...unique];
        });

        if (fetched.length < safeLimit || s + fetched.length >= totalPosts) {
          setHasMore(false);
        } else {
          setHasMore(true);
        }

        return fetched;
      } catch (err) {
        console.error("Error fetching posts:", err);
        return [];
      } finally {
        if (myFetchId === fetchIdRef.current) {
          setLoadingMore(false);
          if (options?.triggeredByRefresh) setIsRefreshing(false);
        }
      }
    },
    [isSearching, searchQuery, totalPosts]
  );

  /* ---------------- effect: initial & pagination fetch ---------------- */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (limit <= 0) return;

      const replace = start === 0;
      const fetched = await fetchPosts(start, limit, { replace });

      if (!cancelled && replace && fetched.length === 0) {
        setPosts([]);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [start, limit, fetchPosts]);

  /* ---------------- handlers ---------------- */
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    setStart(0);
    setLimit(postsPerScroll);
    setHasMore(true);
    setIsSearching(false);
    setSearchQuery("");
    setPosts([]);
    await fetchPosts(0, postsPerScroll, {
      replace: true,
      triggeredByRefresh: true,
    });
  }, [fetchPosts]);

  const loadMorePosts = useCallback(() => {
    if (loadingMore || !hasMore) return;
    const nextStart = posts.length;
    if (nextStart >= totalPosts && totalPosts !== 0) {
      setHasMore(false);
      return;
    }
    setStart(nextStart);
    setLimit(postsPerScroll);
  }, [loadingMore, hasMore, posts.length, totalPosts]);

  const handleSearch = useCallback(async () => {
    const q = searchQuery.trim();
    if (q === "") {
      setIsSearching(false);
      setStart(0);
      setLimit(postsPerScroll);
      setHasMore(true);
      setPosts([]);
      return;
    }

    setIsSearching(true);
    setStart(0);
    setLimit(postsPerScroll);
    setHasMore(true);
    setPosts([]);
    await fetchPosts(0, postsPerScroll, { replace: true });
  }, [searchQuery, fetchPosts]);

  const handleSearchTextChange = useCallback((text: string) => {
    setSearchQuery(text);
    if (text.trim() === "") {
      setIsSearching(false);
      setStart(0);
      setLimit(postsPerScroll);
      setHasMore(true);
      setPosts([]);
    }
  }, []);

  /* ---------------- render helpers ---------------- */
  const renderPost = ({ item }: { item: Post }) => <PostCard post={item} />;

  const renderEmpty = () =>
    posts.length === 0 && !isRefreshing && !loadingMore ? (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>No posts found</Text>
        <Text style={styles.emptyText}>
          {isSearching
            ? "Try adjusting your search terms"
            : "Be the first to share your plant journey!"}
        </Text>
      </View>
    ) : null;

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>
          Loading {posts.length > 0 ? "more " : ""}posts...
        </Text>
      </View>
    );
  };

  const bottomPadding = 90;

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
            postsCount={totalPosts}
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
          posts.length === 0
            ? [styles.emptyList, { paddingBottom: bottomPadding }]
            : { paddingBottom: bottomPadding }
        }
      />

      {!hasMore && posts.length > 0 && (
        <View style={{ alignItems: "center", padding: Spacing.md }}>
          <Text style={{ color: Colors.textSecondary }}>
            You&apos;ve reached the end of the posts.
          </Text>
        </View>
      )}

      {/* Footer - ensure ForumFooter is absolutely positioned itself */}
      <HomeButton />
    </SafeAreaView>
  );
}

/* ---------------- styles ---------------- */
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
});
