import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const LeaderboardScreen = ({ user, onBack, isDarkTheme = false }) => {
  const [fontSize, setFontSize] = useState('normal');
  const [activeTab, setActiveTab] = useState('weekly'); // weekly, monthly, allTime
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [leaderboardData, setLeaderboardData] = useState([]);

  // Theme colors
  const theme = {
    background: isDarkTheme ? '#1a1a1a' : '#f8f9fa',
    cardBackground: isDarkTheme ? '#2d2d2d' : '#ffffff',
    textPrimary: isDarkTheme ? '#ffffff' : '#1a1a1a',
    textSecondary: isDarkTheme ? '#b0b0b0' : '#6b7280',
    textTertiary: isDarkTheme ? '#888888' : '#374151',
    border: isDarkTheme ? '#404040' : '#e5e7eb',
    borderLight: isDarkTheme ? '#333333' : '#f9fafb',
    accent: '#22c55e',
    accentBlue: '#3b82f6',
    shadow: isDarkTheme ? 0.3 : 0.1,
  };

  const getFontSize = useCallback((baseSize) => {
    const multiplier = fontSize === 'extra-large' ? 1.4 : fontSize === 'large' ? 1.2 : 1;
    return baseSize * multiplier;
  }, [fontSize]);

  // Fetch leaderboard data
  const fetchLeaderboardData = async (period = 'weekly') => {
    setIsLoading(true);
    try {
      const mockData = generateMockLeaderboard(period);
      setLeaderboardData(mockData);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  // Generate mock leaderboard data
  const generateMockLeaderboard = (period) => {
    const multiplier = period === 'allTime' ? 30 : period === 'monthly' ? 4 : 1;
    
    const users = [
      { id: user.id, name: user.name, email: user.email, steps: (user.steps || 4500) * multiplier, streak: 12, activities: 8 },
      { id: 2, name: 'Margaret Thompson', email: 'margaret.t@email.com', steps: 8200 * multiplier, streak: 25, activities: 15 },
      { id: 3, name: 'Robert Chen', email: 'robert.c@email.com', steps: 7850 * multiplier, streak: 18, activities: 12 },
      { id: 4, name: 'Elizabeth Moore', email: 'elizabeth.m@email.com', steps: 7200 * multiplier, streak: 22, activities: 14 },
      { id: 5, name: 'James Wilson', email: 'james.w@email.com', steps: 6900 * multiplier, streak: 15, activities: 10 },
      { id: 6, name: 'Patricia Davis', email: 'patricia.d@email.com', steps: 6500 * multiplier, streak: 20, activities: 11 },
      { id: 7, name: 'Michael Brown', email: 'michael.b@email.com', steps: 6100 * multiplier, streak: 9, activities: 7 },
      { id: 8, name: 'Linda Garcia', email: 'linda.g@email.com', steps: 5800 * multiplier, streak: 14, activities: 9 },
      { id: 9, name: 'William Martinez', email: 'william.m@email.com', steps: 5400 * multiplier, streak: 11, activities: 8 },
      { id: 10, name: 'Susan Anderson', email: 'susan.a@email.com', steps: 5100 * multiplier, streak: 16, activities: 10 },
    ];

    return users.sort((a, b) => b.steps - a.steps);
  };

  useEffect(() => {
    fetchLeaderboardData(activeTab);
  }, [activeTab]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchLeaderboardData(activeTab);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const formatNumber = (num) => {
    return num.toLocaleString();
  };

  const getMedalColor = (rank) => {
    if (rank === 1) return '#FFD700';
    if (rank === 2) return '#C0C0C0';
    if (rank === 3) return '#CD7F32';
    return isDarkTheme ? '#4b5563' : '#94a3b8';
  };

  const getMedalEmoji = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `${rank}`;
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 20,
      backgroundColor: theme.cardBackground,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    backButton: {
      padding: 8,
    },
    backButtonText: {
      color: theme.accent,
      fontWeight: '600',
    },
    headerTitle: {
      fontWeight: '700',
      color: theme.textPrimary,
    },
    placeholder: {
      width: 60,
    },
    descriptionContainer: {
      padding: 20,
      paddingBottom: 12,
      backgroundColor: theme.cardBackground,
    },
    description: {
      color: theme.textSecondary,
      textAlign: 'center',
      lineHeight: 20,
    },
    tabContainer: {
      flexDirection: 'row',
      padding: 16,
      backgroundColor: theme.cardBackground,
      gap: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    tab: {
      flex: 1,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 8,
      backgroundColor: theme.borderLight,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.border,
    },
    activeTab: {
      backgroundColor: theme.accent,
      borderColor: theme.accent,
    },
    tabText: {
      color: theme.textTertiary,
      fontWeight: '600',
    },
    activeTabText: {
      color: '#ffffff',
    },
    scrollContainer: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 20,
    },
    loadingContainer: {
      padding: 40,
      alignItems: 'center',
    },
    loadingText: {
      marginTop: 16,
      color: theme.textSecondary,
    },
    emptyContainer: {
      padding: 40,
      alignItems: 'center',
    },
    emptyTitle: {
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 8,
    },
    emptyText: {
      color: theme.textSecondary,
      textAlign: 'center',
    },
    podiumContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'flex-end',
      padding: 20,
      paddingTop: 30,
      backgroundColor: theme.cardBackground,
      marginBottom: 16,
    },
    podiumItem: {
      flex: 1,
      alignItems: 'center',
      marginHorizontal: 4,
    },
    firstPlace: {
      transform: [{ scale: 1.1 }],
    },
    podiumAvatar: {
      width: 50,
      height: 50,
      borderRadius: 25,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 8,
      borderWidth: 3,
    },
    goldAvatar: {
      backgroundColor: isDarkTheme ? '#422800' : '#FFF8DC',
      borderColor: '#FFD700',
    },
    silverAvatar: {
      backgroundColor: isDarkTheme ? '#2a2a2a' : '#F5F5F5',
      borderColor: '#C0C0C0',
    },
    bronzeAvatar: {
      backgroundColor: isDarkTheme ? '#3a2010' : '#FFF5EE',
      borderColor: '#CD7F32',
    },
    podiumAvatarText: {
      fontSize: 20,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    podiumRank: {
      marginBottom: 4,
    },
    podiumName: {
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    podiumSteps: {
      fontWeight: '700',
      color: theme.accent,
      marginBottom: 12,
    },
    podiumBar: {
      width: '100%',
      borderTopLeftRadius: 8,
      borderTopRightRadius: 8,
    },
    goldBar: {
      height: 80,
      backgroundColor: '#FFD700',
    },
    silverBar: {
      height: 60,
      backgroundColor: '#C0C0C0',
    },
    bronzeBar: {
      height: 50,
      backgroundColor: '#CD7F32',
    },
    leaderboardList: {
      padding: 16,
    },
    listTitle: {
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 12,
    },
    leaderboardItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.cardBackground,
      borderRadius: 12,
      padding: 16,
      marginBottom: 8,
      borderWidth: 2,
      borderColor: theme.border,
    },
    topThreeItem: {
      borderColor: theme.accent,
      backgroundColor: isDarkTheme ? '#1a3a2a' : '#f0fdf4',
    },
    currentUserItem: {
      backgroundColor: isDarkTheme ? '#1a2a3a' : '#eff6ff',
      borderColor: theme.accentBlue,
      borderWidth: 2,
    },
    rankBadge: {
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    rankText: {
      fontWeight: '700',
      color: '#ffffff',
    },
    avatarContainer: {
      marginRight: 12,
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: theme.border,
      justifyContent: 'center',
      alignItems: 'center',
    },
    currentUserAvatar: {
      backgroundColor: theme.accentBlue,
    },
    avatarText: {
      fontWeight: '700',
      color: '#ffffff',
    },
    userInfo: {
      flex: 1,
    },
    userName: {
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    currentUserName: {
      color: isDarkTheme ? '#93c5fd' : '#1e40af',
    },
    statsRow: {
      flexDirection: 'row',
      gap: 8,
    },
    statText: {
      color: theme.textSecondary,
    },
    stepsContainer: {
      alignItems: 'flex-end',
    },
    stepsCount: {
      fontWeight: '700',
      color: theme.accent,
    },
    stepsLabel: {
      color: theme.textSecondary,
      marginTop: 2,
    },
    footer: {
      padding: 16,
      backgroundColor: isDarkTheme ? '#1a3a2a' : '#f0fdf4',
      borderTopWidth: 1,
      borderTopColor: theme.accent,
      alignItems: 'center',
    },
    footerText: {
      color: isDarkTheme ? '#86efac' : '#166534',
      fontWeight: '600',
      textAlign: 'center',
    },
  });

  const renderLeaderboardItem = (item, index) => {
    const rank = index + 1;
    const isCurrentUser = item.id === user.id;

    return (
      <View
        key={item.id}
        style={[
          styles.leaderboardItem,
          isCurrentUser && styles.currentUserItem,
          rank <= 3 && styles.topThreeItem,
        ]}
      >
        <View style={[styles.rankBadge, { backgroundColor: getMedalColor(rank) }]}>
          <Text style={[styles.rankText, { fontSize: getFontSize(rank <= 3 ? 18 : 16) }]}>
            {rank <= 3 ? getMedalEmoji(rank) : rank}
          </Text>
        </View>

        <View style={styles.avatarContainer}>
          <View style={[styles.avatar, isCurrentUser && styles.currentUserAvatar]}>
            <Text style={[styles.avatarText, { fontSize: getFontSize(16) }]}>
              {item.name.charAt(0).toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.userInfo}>
          <Text
            style={[
              styles.userName,
              { fontSize: getFontSize(16) },
              isCurrentUser && styles.currentUserName,
            ]}
            numberOfLines={1}
          >
            {item.name} {isCurrentUser && '(You)'}
          </Text>
          <View style={styles.statsRow}>
            <Text style={[styles.statText, { fontSize: getFontSize(12) }]}>
              🔥 {item.streak} day streak
            </Text>
            <Text style={[styles.statText, { fontSize: getFontSize(12) }]}>
              • {item.activities} activities
            </Text>
          </View>
        </View>

        <View style={styles.stepsContainer}>
          <Text style={[styles.stepsCount, { fontSize: getFontSize(18) }]}>
            {formatNumber(item.steps)}
          </Text>
          <Text style={[styles.stepsLabel, { fontSize: getFontSize(10) }]}>steps</Text>
        </View>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={[styles.emptyTitle, { fontSize: getFontSize(20) }]}>
        No Data Available
      </Text>
      <Text style={[styles.emptyText, { fontSize: getFontSize(14) }]}>
        Start tracking your steps to see your ranking!
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Text style={[styles.backButtonText, { fontSize: getFontSize(16) }]}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { fontSize: getFontSize(20) }]}>Leaderboard</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Description */}
      <View style={styles.descriptionContainer}>
        <Text style={[styles.description, { fontSize: getFontSize(14) }]}>
          See how you rank among other LiveWell members! Stay active and climb the leaderboard.
        </Text>
      </View>

      {/* Period Tabs */}
      <View style={styles.tabContainer}>
        {[
          { id: 'weekly', label: 'This Week' },
          { id: 'monthly', label: 'This Month' },
          { id: 'allTime', label: 'All Time' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, activeTab === tab.id && styles.activeTab]}
            onPress={() => handleTabChange(tab.id)}
          >
            <Text
              style={[
                styles.tabText,
                { fontSize: getFontSize(14) },
                activeTab === tab.id && styles.activeTabText,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Leaderboard List */}
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#22c55e']} />
        }
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#22c55e" />
            <Text style={[styles.loadingText, { fontSize: getFontSize(14) }]}>
              Loading leaderboard...
            </Text>
          </View>
        ) : leaderboardData.length === 0 ? (
          renderEmptyState()
        ) : (
          <>
            {/* Top 3 Podium */}
            {leaderboardData.length >= 3 && (
              <View style={styles.podiumContainer}>
                {/* 2nd Place */}
                <View style={styles.podiumItem}>
                  <View style={[styles.podiumAvatar, styles.silverAvatar]}>
                    <Text style={styles.podiumAvatarText}>
                      {leaderboardData[1].name.charAt(0)}
                    </Text>
                  </View>
                  <Text style={[styles.podiumRank, { fontSize: getFontSize(24) }]}>🥈</Text>
                  <Text
                    style={[styles.podiumName, { fontSize: getFontSize(12) }]}
                    numberOfLines={1}
                  >
                    {leaderboardData[1].name.split(' ')[0]}
                  </Text>
                  <Text style={[styles.podiumSteps, { fontSize: getFontSize(14) }]}>
                    {formatNumber(leaderboardData[1].steps)}
                  </Text>
                  <View style={[styles.podiumBar, styles.silverBar]} />
                </View>

                {/* 1st Place */}
                <View style={[styles.podiumItem, styles.firstPlace]}>
                  <View style={[styles.podiumAvatar, styles.goldAvatar]}>
                    <Text style={styles.podiumAvatarText}>
                      {leaderboardData[0].name.charAt(0)}
                    </Text>
                  </View>
                  <Text style={[styles.podiumRank, { fontSize: getFontSize(28) }]}>🥇</Text>
                  <Text
                    style={[styles.podiumName, { fontSize: getFontSize(14) }]}
                    numberOfLines={1}
                  >
                    {leaderboardData[0].name.split(' ')[0]}
                  </Text>
                  <Text style={[styles.podiumSteps, { fontSize: getFontSize(16) }]}>
                    {formatNumber(leaderboardData[0].steps)}
                  </Text>
                  <View style={[styles.podiumBar, styles.goldBar]} />
                </View>

                {/* 3rd Place */}
                <View style={styles.podiumItem}>
                  <View style={[styles.podiumAvatar, styles.bronzeAvatar]}>
                    <Text style={styles.podiumAvatarText}>
                      {leaderboardData[2].name.charAt(0)}
                    </Text>
                  </View>
                  <Text style={[styles.podiumRank, { fontSize: getFontSize(24) }]}>🥉</Text>
                  <Text
                    style={[styles.podiumName, { fontSize: getFontSize(12) }]}
                    numberOfLines={1}
                  >
                    {leaderboardData[2].name.split(' ')[0]}
                  </Text>
                  <Text style={[styles.podiumSteps, { fontSize: getFontSize(14) }]}>
                    {formatNumber(leaderboardData[2].steps)}
                  </Text>
                  <View style={[styles.podiumBar, styles.bronzeBar]} />
                </View>
              </View>
            )}

            {/* Full Leaderboard */}
            <View style={styles.leaderboardList}>
              <Text style={[styles.listTitle, { fontSize: getFontSize(16) }]}>
                Complete Rankings
              </Text>
              {leaderboardData.map((item, index) => renderLeaderboardItem(item, index))}
            </View>
          </>
        )}
      </ScrollView>

      {/* Motivational Footer */}
      <View style={styles.footer}>
        <Text style={[styles.footerText, { fontSize: getFontSize(12) }]}>
          💪 Keep moving to climb higher! Every step counts.
        </Text>
      </View>
    </View>
  );
};

export default LeaderboardScreen;