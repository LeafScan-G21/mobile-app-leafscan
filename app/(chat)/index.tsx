import { Bot, Send, User } from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

type Message = {
  id: number;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
};

export default function index() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hello! I'm your AI assistant. How can I help you today?",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollViewRef = useRef<ScrollView | null>(null);

  const scrollToBottom = () => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: messages.length + 1,
      text: input,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    let userQuestion = input;
    setInput("");
    setIsTyping(true);

    try {
      const formData = new FormData();
      userQuestion +=
        "Answer without saying Hello! I'm a digital extension agent powered by artificial intelligence, working for PlantVillage.";
      formData.append("question", userQuestion);
      formData.append("response_length", "medium");

      const response = await fetch(
        "https://llm.plantvillage.psu.edu:8080/api/v2/ask?session_id=068db4a9-4d5c-77b2-8000-7df536d566e6",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      const botMessage: Message = {
        id: messages.length + 2,
        text:
          data.answer ||
          data.response ||
          "Sorry, I could not process your request.",
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: messages.length + 2,
        text:
          "Sorry, there was an error connecting to the chatbot. Please try again.",
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Bot color="#fff" size={24} />
        </View>
        <View>
          <Text style={styles.headerTitle}>AI Assistant</Text>
          <Text style={styles.headerSubtitle}>Always here to help</Text>
        </View>
      </View>

      {/* Messages */}
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={styles.messagesContainer}
        onContentSizeChange={scrollToBottom}
      >
        {messages.map((message) => (
          <View
            key={message.id}
            style={[
              styles.messageRow,
              message.sender === "user" && styles.userRow,
            ]}
          >
            <View
              style={[
                styles.avatar,
                message.sender === "user"
                  ? styles.userAvatar
                  : styles.botAvatar,
              ]}
            >
              {message.sender === "user" ? (
                <User color="#fff" size={18} />
              ) : (
                <Bot color="#555" size={18} />
              )}
            </View>

            <View
              style={[
                styles.messageBubble,
                message.sender === "user"
                  ? styles.userBubble
                  : styles.botBubble,
              ]}
            >
              <Text
                style={[
                  styles.messageText,
                  message.sender === "user" && { color: "#fff" },
                ]}
              >
                {message.text}
              </Text>
              <Text style={styles.timestamp}>
                {message.timestamp.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Text>
            </View>
          </View>
        ))}

        {isTyping && (
          <View style={styles.messageRow}>
            <View style={[styles.avatar, styles.botAvatar]}>
              <Bot color="#555" size={18} />
            </View>
            <View style={[styles.messageBubble, styles.botBubble]}>
              <ActivityIndicator size="small" color="#666" />
            </View>
          </View>
        )}
      </ScrollView>

      {/* Input Bar */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          placeholder="Type your message..."
          value={input}
          onChangeText={setInput}
          onSubmitEditing={handleSend}
          returnKeyType="send"
        />
        <TouchableOpacity
          onPress={handleSend}
          disabled={!input.trim()}
          style={[
            styles.sendButton,
            !input.trim() && { backgroundColor: "#ccc" },
          ]}
        >
          <Send color="#fff" size={20} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0fdf4" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 16,
    elevation: 3,
  },
  headerIcon: {
    width: 40,
    height: 40,
    backgroundColor: "#16a34a",
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  headerTitle: { fontSize: 18, fontWeight: "600", color: "#1f2937" },
  headerSubtitle: { fontSize: 13, color: "#6b7280" },
  messagesContainer: { padding: 16, gap: 12 },
  messageRow: { flexDirection: "row", alignItems: "flex-end", marginVertical: 4 },
  userRow: { flexDirection: "row-reverse" },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  userAvatar: { backgroundColor: "#16a34a" },
  botAvatar: { backgroundColor: "#d1d5db" },
  messageBubble: {
    maxWidth: "75%",
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginHorizontal: 8,
  },
  userBubble: { backgroundColor: "#16a34a", borderTopRightRadius: 4 },
  botBubble: { backgroundColor: "#fff", borderTopLeftRadius: 4, elevation: 2 },
  messageText: { fontSize: 14, color: "#1f2937" },
  timestamp: { fontSize: 10, color: "#9ca3af", marginTop: 4, textAlign: "right" },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#e5e7eb",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  input: {
    flex: 1,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 14,
  },
  sendButton: {
    backgroundColor: "#16a34a",
    borderRadius: 20,
    padding: 10,
    marginLeft: 8,
  },
});
