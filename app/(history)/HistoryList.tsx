import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import HistoryCard from "./HistoryCard";
import HistoryLoader from "./HistoryLoader";

interface HistoryItem {
  image_url: string;
  prediction: string;
  confidence: number;
  created_at?: string;
  timestamp?: string;
}

interface HistoryListProps {
  userId: string;
}

const API_URL = "http://192.168.56.1:8000/history"; // Use your local IP and backend port

const HistoryList: React.FC<HistoryListProps> = ({ userId }) => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(`${API_URL}/${userId}`);
        if (!response.ok) throw new Error("Failed to fetch history");
        const data = await response.json();
        setHistory(data);
      } catch (err: any) {
        setError(err.message || "Unknown error");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [userId]);

  if (loading) return <HistoryLoader />;
  if (error) return <Text style={styles.error}>{error}</Text>;
  if (history.length === 0) return <Text style={styles.empty}>No history found.</Text>;

  return (
    <FlatList
      data={history}
      keyExtractor={(_, idx) => idx.toString()}
      renderItem={({ item }) => <HistoryCard item={item} />}
      contentContainerStyle={{ paddingBottom: 24 }}
    />
  );
};

const styles = StyleSheet.create({
  error: {
    color: "#ef4444",
    textAlign: "center",
    marginVertical: 24,
    fontSize: 16,
  },
  empty: {
    color: "#64748B",
    textAlign: "center",
    marginVertical: 24,
    fontSize: 16,
  },
});

export default HistoryList;
