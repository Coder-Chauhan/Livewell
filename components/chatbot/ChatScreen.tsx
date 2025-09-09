import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import TextSizeSelector, { TextSize } from './TextSizeSelector';
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 0,
  },
  selectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  messages: {
    flex: 1,
    width: '100%',
    paddingHorizontal: 8,
    paddingBottom: 16,
  },
  bubble: {
    marginVertical: 6,
    marginHorizontal: 8,
    padding: 14,
    borderRadius: 16,
    maxWidth: '85%',
    alignSelf: 'flex-start',
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#e9ecef',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  userBubble: {
    backgroundColor: '#E0F7EC',
    alignSelf: 'flex-end',
    borderColor: '#22c55e',
  },
  botBubble: {
    backgroundColor: '#E3F0FE',
    alignSelf: 'flex-start',
    borderColor: '#3b82f6',
  },
  bubbleText: {
    color: '#555555',
    fontWeight: '500',
    fontSize: 18,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: '#f8f9fa',
    borderTopWidth: 1,
    borderColor: '#e9ecef',
  },
  input: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e9ecef',
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 10,
    fontSize: 16,
    color: '#1a1a1a',
  },
  sendButton: {
    backgroundColor: '#22c55e',
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sendButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  showMoreLessButton: {
    marginTop: 8,
    alignSelf: 'flex-end',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#3b82f6',
  },
  showMoreLessText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});
// ...existing code...


// Updated color palette per specification
// Primary: #22c55e, Secondary: #3b82f6, Text: #555555, Header: #1A1A1A
const COLORS = {
  background: '#F6F4F0',
  primary: '#22c55e',
  secondary: '#3b82f6',
  header: '#1A1A1A',
  accent: '#3b82f6', // using secondary as accent
  userBubble: '#E0F7EC', // light tint of primary for user messages
  botBubble: '#E3F0FE', // light tint of secondary for bot messages
  text: '#555555',
  button: '#22c55e',
  buttonText: '#ffffff',
  input: '#ffffff',
  border: '#D1D1D1',
  placeholder: '#888888',
};

// Centralized health companion system messages
const HEALTH_MESSAGES = {
  reset: "I've cleared our previous chat so we can start fresh. How are you feeling right now?",
  noPrevious: "Hi, I'm your personal health companion. What would you like to focus on today—energy, stress, sleep, nutrition, or something else?",
  freshStart: "Starting a fresh space for you. What's one health goal or concern on your mind?",
  emptyConversation: "This conversation is empty, share how you're feeling or a goal to begin.",
};



type Message = {
  from: 'user' | 'bot';
  text: string;
  expanded?: boolean; // for show more
};

type ChatScreenProps = {
  email: string;
  passkey: string;
  fetchTrigger?: any;
};

export default function ChatScreen({ email, passkey, fetchTrigger }: ChatScreenProps) {
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>('');
  const [textSize, setTextSize] = useState<TextSize>('medium');
  const scrollViewRef = useRef<ScrollView>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [selectingConversation, setSelectingConversation] = useState(false);
  const [conversationChoices, setConversationChoices] = useState<any[] | null>(null);
  // Back handler for selection screen
  const handleBackToLogin = () => {
    setSelectingConversation(false);
    setConversationChoices(null);
    setConversationId(null);
    setMessages([]);
  };
  // Azure API endpoints / config
  const BASE_URL = 'https://mws-apim-test-01.azure-api.net/v1/conversations';
  const SUBSCRIPTION_KEY = '8d7144a492ab484b982f92b12525ec6f'; // TODO: move to secure storage / env
  const [initializing, setInitializing] = useState(false);

  // Helper: map API message objects to internal Message shape
  const mapApiMessages = (apiMessages: any[]): Message[] => {
    if (!Array.isArray(apiMessages)) return [];
    return apiMessages
      .filter(m => m && (m.content || m.text))
      .map(m => ({
        from: m.role === 'user' ? 'user' as const : 'bot' as const,
        text: (m.content || m.text || '').toString(),
      }));
  };

  // Fetch list of conversations for user
  const fetchConversationList = async (emailAddress: string, pass: string) => {
    try {
      const res = await fetch(`${BASE_URL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Ocp-Apim-Subscription-Key': SUBSCRIPTION_KEY,
        },
        body: JSON.stringify({ emailAddress, passkey: pass })
      });
      const data = await res.json();
      // Possible shapes: array, {conversations: []}, or empty
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.conversations)) return data.conversations;
      return [];
    } catch (e) {
      console.log('List conversations error', e);
      return [];
    }
  };

  // Keep an in-memory sorted list of conversations (most recent first)
  const refreshConversationList = async (emailAddress: string, pass: string) => {
    try {
      const list = await fetchConversationList(emailAddress, pass);
      if (Array.isArray(list)) {
        list.sort((a: any, b: any) => new Date(b.updatedAt || b.createdAt || 0).getTime() - new Date(a.updatedAt || a.createdAt || 0).getTime());
        setConversationChoices(list);
      }
    } catch {}
  };

  // Fetch specific conversation by id
  const fetchSpecificConversation = async (convId: string, emailAddress: string, pass: string) => {
    try {
      const res = await fetch(`${BASE_URL}/${convId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Ocp-Apim-Subscription-Key': SUBSCRIPTION_KEY,
        },
        body: JSON.stringify({ emailAddress, passkey: pass })
      });
      const data = await res.json();
      return data;
    } catch (e) {
      console.log('Get conversation error', e);
      return null;
    }
  };

  // Create new conversation with first user message
  const createNewConversation = async (firstMessage: string, emailAddress: string, pass: string) => {
    // Show a supportive, context-aware welcome message from HEALTH_MESSAGES
    setMessages([
      {
        from: 'bot',
        text: HEALTH_MESSAGES.noPrevious,
      },
    ]);
    const res = await fetch(`${BASE_URL}/new`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Ocp-Apim-Subscription-Key': SUBSCRIPTION_KEY,
      },
      body: JSON.stringify({ emailAddress, passkey: pass, message: firstMessage })
    });
    const data = await res.json();
    console.log('Create Conversation API response:', data);
    return data;
  };

  // Send follow-up message in existing conversation
  const sendFollowUpMessage = async (convId: string, messageText: string, emailAddress: string, pass: string) => {
    const res = await fetch(`${BASE_URL}/${convId}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Ocp-Apim-Subscription-Key': SUBSCRIPTION_KEY,
      },
      body: JSON.stringify({ emailAddress, passkey: pass, message: messageText })
    });
    const data = await res.json();
    console.log('Send Message API response:', data);
    return data;
  };

  const insets = useSafeAreaInsets();

  // Open conversation picker from active chat
  const openConversationPicker = async () => {
    if (!email || !passkey) return;
    setInitializing(true);
    const list = await fetchConversationList(email, passkey);
    if (list.length > 0) {
      list.sort((a: any, b: any) => new Date(b.updatedAt || b.createdAt || 0).getTime() - new Date(a.updatedAt || a.createdAt || 0).getTime());
      setConversationChoices(list);
      setSelectingConversation(true);
    } else {
      setConversationChoices([]);
      setSelectingConversation(true);
    }
    setInitializing(false);
  };

  // Load text size
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem('textSize');
        if (saved === 'small' || saved === 'medium' || saved === 'large') {
          setTextSize(saved);
        }
      } catch {}
    })();
  }, []);

  // Fetch conversations on mount or when fetchTrigger changes
  useEffect(() => {
    if (email && passkey) {
      // On open, show conversation list picker if there are any conversations
      (async () => {
        setInitializing(true);
        const list = await fetchConversationList(email, passkey);
        if (Array.isArray(list) && list.length > 0) {
          list.sort((a, b) => new Date(b.updatedAt || b.createdAt || 0).getTime() - new Date(a.updatedAt || a.createdAt || 0).getTime());
          setConversationChoices(list);
          setSelectingConversation(true);
        } else {
          setConversationChoices([]);
          setSelectingConversation(false);
          setMessages([]);
        }
        setInitializing(false);
      })();
    }
  }, [fetchTrigger, email, passkey]);

  // Reset conversation locally
  const resetConversation = async () => {
    setConversationId(null);
  setMessages([{ from: 'bot', text: HEALTH_MESSAGES.reset }]);
    await AsyncStorage.removeItem('conversationId');
    await AsyncStorage.removeItem('messages');
  };

  // Save text size to AsyncStorage
  const handleTextSizeChange = async (size: TextSize) => {
    setTextSize(size);
    try {
      await AsyncStorage.setItem('textSize', size);
    } catch {}
  };

  // Limit max font size for better fit
  const FONT_SIZES = {
    small: 16,
    medium: 22,
    large: 24, // slightly smaller for large
  };

  const sendMessage = async () => {
    console.log('[sendMessage] input:', input, 'email:', email, 'passkey:', passkey, 'conversationId:', conversationId);
    if (!input.trim() || !email || !passkey) {
      console.log('[sendMessage] Blocked: missing input/email/passkey');
      return;
    }
    const userMessage: Message = { from: 'user', text: input };
    setMessages(prev => [...prev, userMessage, { from: 'bot', text: '...', expanded: false }]);
    setInput('');
    setLoading(true);
    try {
      const maxLength = 180;
      if (!conversationId) {
        // First real user message -> create new conversation
        const data = await createNewConversation(userMessage.text, email, passkey);
        console.log('[sendMessage] createNewConversation response:', data);
        const convId = data.conversationId || data.id;
        if (convId) {
          setConversationId(convId);
          await AsyncStorage.setItem('conversationId', convId.toString());
          // After creating a new conversation, refresh list so it appears in picker
          refreshConversationList(email, passkey);
        }
        let newMsgs: Message[] = [];
        if (Array.isArray(data.messages)) {
          newMsgs = mapApiMessages(data.messages);
        } else {
          const assistantText = (data.assistantMessage && data.assistantMessage.content) || data.reply || data.answer || data.message || 'No reply.';
          newMsgs = [userMessage, assistantText.length > maxLength ? { from: 'bot', text: assistantText, expanded: false } : { from: 'bot', text: assistantText }];
        }
        setMessages(newMsgs);
        await AsyncStorage.setItem('messages', JSON.stringify(newMsgs));
      } else {
        // Follow-up message
        const data = await sendFollowUpMessage(conversationId, userMessage.text, email, passkey);
        console.log('[sendMessage] sendFollowUpMessage response:', data);
        const assistantText = (data.assistantMessage && data.assistantMessage.content) || data.reply || data.answer || data.message || 'No reply.';
        setMessages(prev => {
          const prevWithoutLoader = prev.slice(0, -1); // remove '...'
          const botMsg: Message = assistantText.length > maxLength
            ? { from: 'bot', text: assistantText, expanded: false }
            : { from: 'bot', text: assistantText };
          const newMessages: Message[] = [
            ...prevWithoutLoader,
            botMsg
          ];
          AsyncStorage.setItem('messages', JSON.stringify(newMessages));
          return newMessages;
        });
        // Refresh list to update updatedAt ordering
        refreshConversationList(email, passkey);
      }
    } catch (e) {
      console.log('[sendMessage] error:', e);
      setMessages(prev => {
        const prevWithoutLoader = prev.slice(0, -1);
        return [...prevWithoutLoader, { from: 'bot', text: 'Error connecting to server.' }];
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages]);



  // Show conversation picker if needed
  if (selectingConversation && conversationChoices) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }} edges={["top","bottom"]}>
        <View style={{ paddingHorizontal: 20, paddingTop: 12, flex:1 }}>
          <View style={{ flexDirection:'row', alignItems:'center', marginBottom:12 }}>
            {/* Back button removed for cleaner UI */}
            <Text style={{ fontSize: 26, fontWeight: '700', color: COLORS.header, flexShrink:1 }}>Select a Conversation</Text>
          </View>
          <ScrollView style={{ flex:1 }} contentContainerStyle={{ paddingBottom: (insets.bottom || 16) + 120 }} showsVerticalScrollIndicator={false}>
            {conversationChoices.map((c:any, idx:number) => {
              const title = c.title || `Conversation ${idx+1}`;
              const updated = c.updatedAt || c.createdAt;
              return (
                <TouchableOpacity
                  key={c.id || c._id || idx}
                  style={{ backgroundColor:'#fff', padding:14, borderRadius:12, marginBottom:12, borderWidth:1, borderColor:COLORS.border }}
                  onPress={async () => {
                    const convId = c.id || c._id || c.conversationId;
                    if (!convId) return;
                    setInitializing(true);
                    setSelectingConversation(false);
                    setConversationId(convId);
                    await AsyncStorage.setItem('conversationId', convId.toString());
                    const detail = await fetchSpecificConversation(convId, email, passkey);
                    const msgs = mapApiMessages(detail?.messages || []);
                    if (msgs.length) {
                      setMessages(msgs);
                      await AsyncStorage.setItem('messages', JSON.stringify(msgs));
                    } else {
                      setMessages([{ from: 'bot', text: 'Conversation is empty. Say something to begin.' }]);
                    }
                    setInitializing(false);
                  }}
                >
                  <Text style={{ fontSize:18, fontWeight:'600', color: COLORS.text }}>{title}</Text>
                  {updated && <Text style={{ fontSize:12, color:'#777', marginTop:4 }}>{new Date(updated).toLocaleString()}</Text>}
                </TouchableOpacity>
              );
            })}
            {conversationChoices.length === 0 && (
              <Text style={{ color: COLORS.text, opacity:0.75 }}>No previous conversations. Start a new one.</Text>
            )}
          </ScrollView>
          <TouchableOpacity
            accessibilityLabel="Start new conversation"
            style={{
              position:'absolute',
              left:20,
              right:20,
              bottom:(insets.bottom || 16) + 12,
              backgroundColor: COLORS.primary,
              padding:18,
              borderRadius:18,
              alignItems:'center',
              shadowColor:'#000',
              shadowOffset:{width:0,height:3},
              shadowOpacity:0.25,
              shadowRadius:5,
              elevation:5
            }}
            onPress={async () => {
              setSelectingConversation(false);
              setConversationId(null);
              setMessages([{ from: 'bot', text: HEALTH_MESSAGES.freshStart }]);
              await AsyncStorage.removeItem('conversationId');
              await AsyncStorage.removeItem('messages');
            }}
          >
            <Text style={{ color:'#fff', fontSize:17, fontWeight:'600' }}>Start New Conversation</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
      >
        <View style={{ flex: 1 }}>
          <View style={[styles.container, { flex: 1 }]}> 
            <View style={[styles.selectorRow, { flexDirection: 'row', gap: 12, flexWrap:'wrap' }]}> 
              {conversationId && (
                <TouchableOpacity
                  onPress={openConversationPicker}
                  accessibilityLabel="Change conversation"
                  style={{ backgroundColor: COLORS.secondary, paddingVertical:8, paddingHorizontal:14, borderRadius:12 }}>
                  <Text style={{ color:'#fff', fontWeight:'600' }}>Conversations</Text>
                </TouchableOpacity>
              )}
              <TextSizeSelector value={textSize} onChange={handleTextSizeChange} />
              <TouchableOpacity
                style={{
                  backgroundColor: COLORS.secondary,
                  paddingVertical: 8,
                  paddingHorizontal: 14,
                  borderRadius: 12,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.15,
                  shadowRadius: 2,
                }}
                onPress={resetConversation}
                accessibilityLabel="Reset conversation"
              >
                <Text style={{ color: '#fff', fontWeight: '600' }}>Reset</Text>
              </TouchableOpacity>
            </View>
            <ScrollView
              ref={scrollViewRef}
              style={styles.messages}
              contentContainerStyle={{ paddingTop: 8, paddingBottom: 80 }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {messages.map((msg: Message, idx: number) => {
                if (msg.from === 'bot' && msg.text.length > 180) {
                  if (!msg.expanded) {
                    return (
                      <View
                        key={idx}
                        style={[
                          styles.bubble,
                          styles.botBubble,
                          { borderWidth: 2, borderColor: COLORS.border },
                        ]}
                      >
                        <Text style={[styles.bubbleText, { fontSize: FONT_SIZES[textSize], lineHeight: FONT_SIZES[textSize] + 8 }]}> 
                          {msg.text.slice(0, 180)}...
                        </Text>
                        <TouchableOpacity
                          onPress={() => {
                            setMessages(prev => prev.map((m, i) => i === idx ? { ...m, expanded: true } : m));
                          }}
                          style={styles.showMoreLessButton}
                          accessibilityLabel="Show more"
                        >
                          <Text style={styles.showMoreLessText}>Show more</Text>
                        </TouchableOpacity>
                      </View>
                    );
                  } else {
                    return (
                      <View
                        key={idx}
                        style={[
                          styles.bubble,
                          styles.botBubble,
                          { borderWidth: 2, borderColor: COLORS.border },
                        ]}
                      >
                        <Text style={[styles.bubbleText, { fontSize: FONT_SIZES[textSize], lineHeight: FONT_SIZES[textSize] + 8 }]}>{msg.text}</Text>
                        <TouchableOpacity
                          onPress={() => {
                            setMessages(prev => prev.map((m, i) => i === idx ? { ...m, expanded: false } : m));
                          }}
                          style={styles.showMoreLessButton}
                          accessibilityLabel="Show less"
                        >
                          <Text style={styles.showMoreLessText}>Show less</Text>
                        </TouchableOpacity>
                      </View>
                    );
                  }
                }
                return (
                  <View
                    key={idx}
                    style={[
                      styles.bubble,
                      msg.from === 'user' ? styles.userBubble : styles.botBubble,
                      { borderWidth: 2, borderColor: COLORS.border },
                    ]}
                  >
                    <Text style={[
                      styles.bubbleText,
                      {
                        fontSize: FONT_SIZES[textSize],
                        lineHeight: FONT_SIZES[textSize] + 8,
                        maxWidth: '100%',
                      },
                    ]}>{msg.text}</Text>
                  </View>
                );
              })}
    {(loading || initializing) && (
        <View style={{ alignItems: 'center', marginVertical: 12 }}>
      <Text style={{ color: COLORS.primary, fontSize: 18 }}>{initializing ? 'Loading conversation...' : 'Loading...'}</Text>
        </View>
      )}
            </ScrollView>
          </View>
          <View style={[styles.inputRow, { marginBottom: Platform.OS === 'ios' ? 8 + (60) : 8 }]}> 
            <TextInput
              style={[styles.input, { fontSize: FONT_SIZES[textSize], color: COLORS.text }]}
              value={input}
              onChangeText={setInput}
              placeholder="Type your message..."
              placeholderTextColor={COLORS.placeholder}
              accessibilityLabel="Message input"
              returnKeyType="send"
              onSubmitEditing={() => { if (input.trim()) sendMessage(); }}
              blurOnSubmit={false}
            />
            <TouchableOpacity
              style={styles.sendButton}
              onPress={() => { if (input.trim()) sendMessage(); }}
              accessibilityLabel="Send message"
              disabled={loading || !input.trim()}
            >
              <Ionicons name="send" size={32} color={COLORS.buttonText} />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ...existing code...
