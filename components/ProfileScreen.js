// screens/ProfileScreen.js
import { useCallback, useState } from 'react';
import {
  Alert,
  Dimensions,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');

const ProfileScreen = ({ user, onUpdateUser, onLogout, onBack, isDarkTheme = false }) => {
  const [fontSize, setFontSize] = useState('normal');
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState({
    name: user.name || '',
    email: user.email || '',
    phoneNumber: user.phoneNumber || '',
    age: user.age || '',
    height: user.height || '',
    weight: user.weight || '',
    medicalConditions: user.medicalConditions || [],
    medications: user.medications || [],
    exerciseLevel: user.exerciseLevel || 'light',
    mobilityAids: user.mobilityAids || [],
    emergencyContact: user.emergencyContact || { name: '', phone: '' },
    dietaryRestrictions: user.dietaryRestrictions || [],
    fallHistory: user.fallHistory || 'no',
    livingSituation: user.livingSituation || 'independent',
  });

  // Theme colors
  const theme = {
    background: isDarkTheme ? '#1a1a1a' : '#f8f9fa',
    cardBackground: isDarkTheme ? '#2d2d2d' : '#ffffff',
    textPrimary: isDarkTheme ? '#ffffff' : '#1a1a1a',
    textSecondary: isDarkTheme ? '#b0b0b0' : '#666666',
    textTertiary: isDarkTheme ? '#888888' : '#333333',
    border: isDarkTheme ? '#404040' : '#e9ecef',
    borderLight: isDarkTheme ? '#333333' : '#f8f9fa',
    inputBackground: isDarkTheme ? '#1a1a1a' : '#ffffff',
    shadow: isDarkTheme ? 0.3 : 0.1,
    accent: '#22c55e',
    accentBlue: '#3b82f6',
  };

  const API_BASE_URL = 'https://mws-apim-test-01.azure-api.net/v1';
  const subscriptionKey = process.env.EXPO_PUBLIC_APIM_KEY || '8d7144a492ab484b982f92b12525ec6f';

  const updateProfileAPI = async (profileData) => {
    const response = await fetch(`${API_BASE_URL}/user/profile/update`, {
      method: 'POST',
      headers: {
        Host: 'mws-apim-test-01.azure-api.net',
        'Content-Type': 'application/json',
        'Ocp-Apim-Subscription-Key': subscriptionKey,
      },
      body: JSON.stringify(profileData),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`API Error: ${response.status} - ${err}`);
    }
    return response.json();
  };

  const getFontSize = useCallback((baseSize) => {
    const multiplier = fontSize === 'extra-large' ? 1.4 : fontSize === 'large' ? 1.2 : 1;
    return baseSize * multiplier;
  }, [fontSize]);

  const handleSave = async () => {
    if (!editedProfile.name.trim() || !editedProfile.email.trim()) {
      if (Platform.OS === 'web') {
        window.alert('Please fill in your name and email address.');
      } else {
        Alert.alert('Error', 'Please fill in your name and email address.');
      }
      return;
    }

    try {
      const payload = {
        emailAddress: editedProfile.email,
        passkey: user.passkey || user.password || 'mySecurePass123',
        profile: editedProfile,
      };

      await updateProfileAPI(payload);

      const updatedUser = { ...user, ...editedProfile };
      
      if (onUpdateUser) {
        onUpdateUser(updatedUser);
      }

      setIsEditing(false);
      Platform.OS === 'web'
        ? window.alert('Your profile has been updated!')
        : Alert.alert('Success', 'Your profile has been updated!');
    } catch (err) {
      console.error('Profile update error:', err);
      Platform.OS === 'web'
        ? window.alert('Update failed: ' + err.message)
        : Alert.alert('Update Failed', err.message);
    }
  };

  const handleCancel = () => {
    setEditedProfile({
      name: user.name || '',
      email: user.email || '',
      phoneNumber: user.phoneNumber || '',
      age: user.age || '',
      height: user.height || '',
      weight: user.weight || '',
      medicalConditions: user.medicalConditions || [],
      medications: user.medications || [],
      exerciseLevel: user.exerciseLevel || 'light',
      mobilityAids: user.mobilityAids || [],
      emergencyContact: user.emergencyContact || { name: '', phone: '' },
      dietaryRestrictions: user.dietaryRestrictions || [],
      fallHistory: user.fallHistory || 'no',
      livingSituation: user.livingSituation || 'independent',
    });
    setIsEditing(false);
  };

  const updateArrayField = (field, value, checked) => {
    setEditedProfile((prev) => ({
      ...prev,
      [field]: checked ? [...prev[field], value] : prev[field].filter((item) => item !== value),
    }));
  };

  const generatePersonalizedTips = () => {
    const tips = [];
    const age = parseInt(user.age) || 65;
    const conditions = user.medicalConditions || [];
    const exerciseLevel = user.exerciseLevel || 'light';
    const fallHistory = user.fallHistory || 'no';
    const mobilityAids = user.mobilityAids || [];

    if (age >= 75) tips.push({ category: 'Exercise', tip: 'Focus on balance exercises daily - try standing on one foot for 30 seconds', icon: '⚖️', priority: 'high' });
    if (exerciseLevel === 'sedentary') tips.push({ category: 'Activity', tip: 'Start with 5-minute walks twice daily and gradually increase', icon: '🚶‍♂️', priority: 'high' });
    if (fallHistory === 'yes') {
      tips.push({ category: 'Safety', tip: 'Remove loose rugs and ensure good lighting in all walkways', icon: '🏠', priority: 'high' });
      tips.push({ category: 'Exercise', tip: 'Practice tai chi or chair exercises to improve balance', icon: '🧘‍♀️', priority: 'medium' });
    }
    if (conditions.includes('diabetes')) tips.push({ category: 'Nutrition', tip: 'Eat protein with each meal to help stabilize blood sugar', icon: '🍽️', priority: 'high' });
    if (conditions.includes('arthritis')) tips.push({ category: 'Exercise', tip: 'Try water exercises - they are gentle on joints', icon: '🏊‍♀️', priority: 'medium' });
    if (conditions.includes('osteoporosis')) tips.push({ category: 'Nutrition', tip: 'Ensure adequate calcium and vitamin D intake daily', icon: '🥛', priority: 'high' });
    if (mobilityAids.includes('walker') || mobilityAids.includes('cane')) tips.push({ category: 'Safety', tip: 'Have your mobility aid checked regularly for proper fit and wear', icon: '🦯', priority: 'medium' });

    if (tips.length === 0) tips.push(
      { category: 'Exercise', tip: 'Aim for 150 minutes of moderate activity per week', icon: '💪', priority: 'medium' },
      { category: 'Nutrition', tip: 'Include colorful fruits and vegetables in every meal', icon: '🥗', priority: 'medium' },
      { category: 'Social', tip: 'Stay connected with friends and family regularly', icon: '👥', priority: 'medium' }
    );

    return tips;
  };

  const personalizedTips = generatePersonalizedTips();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    scrollContainer: {
      flex: 1,
      padding: 20,
    },
    headerRow: { 
      flexDirection: 'row', 
      justifyContent: 'space-between', 
      padding: 20, 
      backgroundColor: theme.cardBackground, 
      alignItems: 'center',
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    headerTitle: { 
      fontSize: 20, 
      fontWeight: '700',
      color: theme.textPrimary,
    },
    editButton: {
      backgroundColor: theme.accent,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 8,
    },
    editButtonText: {
      color: '#fff',
      fontWeight: '600',
      fontSize: 14,
    },

    sectionTitle: { 
      fontSize: 18, 
      fontWeight: '700', 
      marginBottom: 8,
      color: theme.textPrimary,
    },
    sectionDescription: { 
      color: theme.textSecondary, 
      marginBottom: 16 
    },

    eventCard: { 
      backgroundColor: theme.cardBackground, 
      padding: 20, 
      borderRadius: 16, 
      marginBottom: 16, 
      borderWidth: 2, 
      borderColor: theme.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: theme.shadow,
      shadowRadius: 4,
      elevation: 3,
    },
    avatarCircle: { 
      backgroundColor: theme.accent, 
      borderRadius: 40, 
      width: 80, 
      height: 80, 
      justifyContent: 'center', 
      alignItems: 'center', 
      marginBottom: 12 
    },
    avatarLetter: { 
      color: '#fff', 
      fontWeight: '700' 
    },
    avoidTitle: { 
      fontSize: 20, 
      fontWeight: '700', 
      marginTop: 8,
      color: theme.textPrimary,
    },
    avoidDescription: { 
      color: theme.textSecondary, 
      marginTop: 4 
    },

    flexRow: { 
      flexDirection: 'row', 
      justifyContent: 'space-between' 
    },
    wrapRow: { 
      flexDirection: 'row', 
      flexWrap: 'wrap' 
    },

    eventTitle: { 
      fontSize: 16, 
      fontWeight: '700', 
      marginBottom: 12,
      color: theme.textPrimary,
    },
    eventDetails: { 
      marginTop: 8 
    },
    eventDetail: { 
      marginBottom: 8, 
      color: theme.textTertiary,
      lineHeight: 20,
    },

    inputContainer: { 
      marginBottom: 16 
    },
    inputLabel: { 
      fontWeight: '600', 
      marginBottom: 8,
      color: theme.textPrimary,
    },
    textInput: { 
      borderWidth: 2, 
      borderColor: theme.border, 
      borderRadius: 12, 
      padding: 16, 
      backgroundColor: theme.inputBackground,
      minHeight: 56,
      color: theme.textPrimary,
    },

    optionButton:{ 
      borderWidth: 2, 
      borderColor: theme.border, 
      borderRadius: 8, 
      paddingVertical: 10, 
      paddingHorizontal: 16, 
      marginRight: 8, 
      marginBottom: 8,
      backgroundColor: theme.cardBackground,
    },
    optionButtonActive: { 
      backgroundColor: theme.accent, 
      borderColor: theme.accent 
    },
    optionButtonText: { 
      color: theme.textTertiary,
      fontWeight: '500',
    },
    optionButtonTextActive: { 
      color: '#fff' 
    },

    checkboxOption: { 
      borderWidth: 2, 
      borderColor: theme.border, 
      borderRadius: 8, 
      paddingVertical: 8, 
      paddingHorizontal: 12, 
      marginRight: 8, 
      marginBottom: 8,
      backgroundColor: theme.cardBackground,
    },
    checkboxOptionActive: { 
      backgroundColor: theme.accentBlue, 
      borderColor: theme.accentBlue 
    },
    checkboxOptionText: { 
      color: theme.textTertiary,
      fontWeight: '500',
      fontSize: 12,
    },
    checkboxOptionTextActive: { 
      color: '#fff' 
    },

    tipCard: { 
      backgroundColor: theme.borderLight, 
      padding: 16, 
      borderRadius: 12, 
      marginBottom: 12, 
      borderLeftWidth: 4, 
      borderLeftColor: '#f59e0b',
      borderWidth: 1,
      borderColor: theme.border,
    },

    statsContainer: { 
      flexDirection: 'row', 
      justifyContent: 'space-between', 
      marginTop: 12,
      gap: 12,
    },
    statCard: { 
      flex: 1, 
      backgroundColor: theme.cardBackground, 
      borderRadius: 16, 
      padding: 16, 
      alignItems: 'center', 
      borderWidth: 2, 
      borderColor: theme.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: theme.shadow,
      shadowRadius: 4,
      elevation: 3,
    },
    statIcon: { 
      borderRadius: 25, 
      width: 50, 
      height: 50, 
      justifyContent: 'center', 
      alignItems: 'center', 
      marginBottom: 8 
    },
    statIconEmoji: { 
      fontSize: 20 
    },
    statNumber: { 
      fontSize: 18, 
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    statLabel: { 
      color: theme.textSecondary, 
      fontSize: 12,
      textAlign: 'center',
    },

    helpContainer: { 
      backgroundColor: isDarkTheme ? '#1a3a2a' : '#f0fdf4', 
      padding: 20, 
      borderRadius: 16, 
      alignItems: 'center', 
      marginTop: 12,
      borderWidth: 2,
      borderColor: theme.accent,
    },
    helpIcon: { 
      backgroundColor: theme.accent, 
      padding: 12, 
      borderRadius: 30, 
      marginBottom: 12 
    },
    helpIconEmoji: { 
      fontSize: 20,
      color: '#fff',
    },
    helpTitle: { 
      fontWeight: '700', 
      fontSize: 16, 
      marginBottom: 8,
      color: theme.textPrimary,
    },
    helpText: { 
      color: theme.textTertiary, 
      textAlign: 'center',
      lineHeight: 20,
    },

    // Bottom Button Styles
    bottomButtonContainer: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: theme.cardBackground,
      padding: 20,
      paddingBottom: Platform.OS === 'ios' ? 34 : 20,
      flexDirection: 'row',
      gap: 12,
      borderTopWidth: 1,
      borderTopColor: theme.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: theme.shadow,
      shadowRadius: 4,
      elevation: 5,
    },
    bottomButton: {
      flex: 1,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 44,
    },
    cancelButton: {
      backgroundColor: '#6b7280',
    },
    saveButton: {
      backgroundColor: theme.accent,
    },
    bottomButtonText: {
      color: '#fff',
      fontWeight: '600',
      fontSize: 14,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={[styles.headerTitle, { fontSize: getFontSize(20) }]}>My Profile</Text>
        {!isEditing && (
          <TouchableOpacity 
            style={styles.editButton} 
            onPress={() => setIsEditing(true)}
          >
            <Text style={styles.editButtonText}>Edit</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView 
        style={styles.scrollContainer} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: isEditing ? 100 : 20 }}
      >
        <Text style={[styles.sectionDescription, { fontSize: getFontSize(14) }]}>
          {isEditing ? 'Update your personal information' : 'Manage your account and health information'}
        </Text>

        {/* Profile Header */}
        <View style={[styles.eventCard, { alignItems: 'center', marginBottom: 24 }]}>
          <View style={styles.avatarCircle}>
            <Text style={[styles.avatarLetter, { fontSize: getFontSize(28) }]}>
              {(user.name || user.email || 'U').charAt(0).toUpperCase()}
            </Text>
          </View>

          <Text style={[styles.avoidTitle, { fontSize: getFontSize(20) }]}>
            {user.name || 'User'}
          </Text>
          <Text style={[styles.avoidDescription, { fontSize: getFontSize(14) }]}>
            {user.email}
          </Text>
        </View>

        {/* Personal Information */}
        <View style={styles.eventCard}>
          <Text style={[styles.eventTitle, { fontSize: getFontSize(16) }]}>
            Personal Information
          </Text>

          {isEditing ? (
            <View>
              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { fontSize: getFontSize(14) }]}>Full Name *</Text>
                <TextInput 
                  style={[styles.textInput, { fontSize: getFontSize(14) }]} 
                  value={editedProfile.name} 
                  onChangeText={(t) => setEditedProfile(p => ({...p, name: t}))} 
                  placeholder="Enter your full name"
                  placeholderTextColor={theme.textSecondary}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { fontSize: getFontSize(14) }]}>Email Address *</Text>
                <TextInput 
                  style={[styles.textInput, { fontSize: getFontSize(14) }]} 
                  value={editedProfile.email} 
                  onChangeText={(t) => setEditedProfile(p => ({...p, email: t}))} 
                  placeholder="Enter your email" 
                  keyboardType="email-address"
                  placeholderTextColor={theme.textSecondary}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { fontSize: getFontSize(14) }]}>Phone Number</Text>
                <TextInput 
                  style={[styles.textInput, { fontSize: getFontSize(14) }]} 
                  value={editedProfile.phoneNumber} 
                  onChangeText={(t) => setEditedProfile(p => ({...p, phoneNumber: t}))} 
                  placeholder="Enter your phone number" 
                  keyboardType="phone-pad"
                  placeholderTextColor={theme.textSecondary}
                />
              </View>

              <View style={styles.flexRow}>
                <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
                  <Text style={[styles.inputLabel, { fontSize: getFontSize(14) }]}>Age</Text>
                  <TextInput 
                    style={[styles.textInput, { fontSize: getFontSize(14) }]} 
                    value={editedProfile.age?.toString()} 
                    onChangeText={(t) => setEditedProfile(p => ({...p, age: t}))} 
                    placeholder="Age" 
                    keyboardType="numeric"
                    placeholderTextColor={theme.textSecondary}
                  />
                </View>

                <View style={[styles.inputContainer, { flex: 1, marginHorizontal: 4 }]}>
                  <Text style={[styles.inputLabel, { fontSize: getFontSize(14) }]}>Height (cm)</Text>
                  <TextInput 
                    style={[styles.textInput, { fontSize: getFontSize(14) }]} 
                    value={editedProfile.height?.toString()} 
                    onChangeText={(t) => setEditedProfile(p => ({...p, height: t}))} 
                    placeholder="Height" 
                    keyboardType="numeric"
                    placeholderTextColor={theme.textSecondary}
                  />
                </View>

                <View style={[styles.inputContainer, { flex: 1, marginLeft: 8 }]}>
                  <Text style={[styles.inputLabel, { fontSize: getFontSize(14) }]}>Weight (kg)</Text>
                  <TextInput 
                    style={[styles.textInput, { fontSize: getFontSize(14) }]} 
                    value={editedProfile.weight?.toString()} 
                    onChangeText={(t) => setEditedProfile(p => ({...p, weight: t}))} 
                    placeholder="Weight" 
                    keyboardType="numeric"
                    placeholderTextColor={theme.textSecondary}
                  />
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.eventDetails}>
              <Text style={[styles.eventDetail, { fontSize: getFontSize(14) }]}>
                👤 Name: {user.name || 'Not provided'}
              </Text>
              <Text style={[styles.eventDetail, { fontSize: getFontSize(14) }]}>
                📧 Email: {user.email}
              </Text>
              <Text style={[styles.eventDetail, { fontSize: getFontSize(14) }]}>
                📱 Phone: {user.phoneNumber || 'Not provided'}
              </Text>
              <Text style={[styles.eventDetail, { fontSize: getFontSize(14) }]}>
                🎂 Age: {user.age || 'Not provided'}
              </Text>
              <Text style={[styles.eventDetail, { fontSize: getFontSize(14) }]}>
                📏 Height: {user.height ? `${user.height} cm` : 'Not provided'}
              </Text>
              <Text style={[styles.eventDetail, { fontSize: getFontSize(14) }]}>
                ⚖️ Weight: {user.weight ? `${user.weight} kg` : 'Not provided'}
              </Text>
            </View>
          )}
        </View>

        {/* Health Information */}
        <View style={styles.eventCard}>
          <Text style={[styles.eventTitle, { fontSize: getFontSize(16) }]}>
            Health Information
          </Text>

          {isEditing ? (
            <View>
              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { fontSize: getFontSize(14) }]}>Exercise Level</Text>
                <View style={styles.wrapRow}>
                  {['sedentary', 'light', 'moderate', 'active'].map((level) => (
                    <TouchableOpacity
                      key={level}
                      style={[styles.optionButton, editedProfile.exerciseLevel === level && styles.optionButtonActive]}
                      onPress={() => setEditedProfile(p => ({...p, exerciseLevel: level}))}
                    >
                      <Text style={[
                        styles.optionButtonText, 
                        { fontSize: getFontSize(12) },
                        editedProfile.exerciseLevel === level && styles.optionButtonTextActive
                      ]}>
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { fontSize: getFontSize(14) }]}>Medical Conditions</Text>
                <View style={styles.wrapRow}>
                  {['diabetes', 'arthritis', 'osteoporosis', 'heart_disease', 'hypertension', 'none'].map((condition) => {
                    const checked = editedProfile.medicalConditions.includes(condition);
                    return (
                      <TouchableOpacity
                        key={condition}
                        style={[styles.checkboxOption, checked && styles.checkboxOptionActive]}
                        onPress={() => updateArrayField('medicalConditions', condition, !checked)}
                      >
                        <Text style={[
                          styles.checkboxOptionText, 
                          { fontSize: getFontSize(12) },
                          checked && styles.checkboxOptionTextActive
                        ]}>
                          {condition.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { fontSize: getFontSize(14) }]}>Fall History</Text>
                <View style={styles.wrapRow}>
                  {['no', 'yes'].map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[styles.optionButton, editedProfile.fallHistory === option && styles.optionButtonActive]}
                      onPress={() => setEditedProfile(p => ({...p, fallHistory: option}))}
                    >
                      <Text style={[
                        styles.optionButtonText, 
                        { fontSize: getFontSize(12) },
                        editedProfile.fallHistory === option && styles.optionButtonTextActive
                      ]}>
                        {option === 'no' ? 'No Falls' : 'Had Falls'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { fontSize: getFontSize(14) }]}>Mobility Aids</Text>
                <View style={styles.wrapRow}>
                  {['none', 'cane', 'walker', 'wheelchair'].map((aid) => {
                    const checked = editedProfile.mobilityAids.includes(aid);
                    return (
                      <TouchableOpacity
                        key={aid}
                        style={[styles.checkboxOption, checked && styles.checkboxOptionActive]}
                        onPress={() => updateArrayField('mobilityAids', aid, !checked)}
                      >
                        <Text style={[
                          styles.checkboxOptionText, 
                          { fontSize: getFontSize(12) },
                          checked && styles.checkboxOptionTextActive
                        ]}>
                          {aid.charAt(0).toUpperCase() + aid.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { fontSize: getFontSize(14) }]}>Emergency Contact Name</Text>
                <TextInput 
                  style={[styles.textInput, { fontSize: getFontSize(14) }]} 
                  value={editedProfile.emergencyContact.name} 
                  onChangeText={(t) => setEditedProfile(p => ({
                    ...p, 
                    emergencyContact: { ...p.emergencyContact, name: t }
                  }))} 
                  placeholder="Enter emergency contact name"
                  placeholderTextColor={theme.textSecondary}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { fontSize: getFontSize(14) }]}>Emergency Contact Phone</Text>
                <TextInput 
                  style={[styles.textInput, { fontSize: getFontSize(14) }]} 
                  value={editedProfile.emergencyContact.phone} 
                  onChangeText={(t) => setEditedProfile(p => ({
                    ...p, 
                    emergencyContact: { ...p.emergencyContact, phone: t }
                  }))} 
                  placeholder="Enter emergency contact phone" 
                  keyboardType="phone-pad"
                  placeholderTextColor={theme.textSecondary}
                />
              </View>
            </View>
          ) : (
            <View style={styles.eventDetails}>
              <Text style={[styles.eventDetail, { fontSize: getFontSize(14) }]}>
                💪 Exercise Level: {user.exerciseLevel ? user.exerciseLevel.charAt(0).toUpperCase() + user.exerciseLevel.slice(1) : 'Not specified'}
              </Text>
              <Text style={[styles.eventDetail, { fontSize: getFontSize(14) }]}>
                🏥 Medical Conditions: {user.medicalConditions && user.medicalConditions.length > 0 ? user.medicalConditions.join(', ').replace(/\b\w/g, (l) => l.toUpperCase()) : 'None reported'}
              </Text>
              <Text style={[styles.eventDetail, { fontSize: getFontSize(14) }]}>
                ⚠️ Fall History: {user.fallHistory === 'yes' ? 'Has experienced falls' : 'No recent falls'}
              </Text>
              <Text style={[styles.eventDetail, { fontSize: getFontSize(14) }]}>
                🦯 Mobility Aids: {user.mobilityAids && user.mobilityAids.length > 0 ? user.mobilityAids.join(', ').replace(/\b\w/g, (l) => l.toUpperCase()) : 'None used'}
              </Text>
            </View>
          )}
        </View>

        {/* Emergency Contact */}
        <View style={styles.eventCard}>
          <Text style={[styles.eventTitle, { fontSize: getFontSize(16) }]}>Emergency Contact</Text>
          <View style={styles.eventDetails}>
            <Text style={[styles.eventDetail, { fontSize: getFontSize(14) }]}>
              👨‍⚕️ Emergency Contact: {user.emergencyContact?.name || 'Not provided'}
            </Text>
            <Text style={[styles.eventDetail, { fontSize: getFontSize(14) }]}>
              📞 Emergency Phone: {user.emergencyContact?.phone || 'Not provided'}
            </Text>
          </View>
        </View>

        {/* Personalized Health Tips */}
        {!isEditing && personalizedTips.length > 0 && (
          <View style={styles.eventCard}>
            <Text style={[styles.eventTitle, { fontSize: getFontSize(16) }]}>
              Your Personalized Health Tips
            </Text>
            <Text style={[styles.avoidDescription, { marginBottom: 16, textAlign: 'center', fontSize: getFontSize(14) }]}>
              Based on your profile, here are specific recommendations to help maintain your health and independence
            </Text>

            {personalizedTips.map((tip, index) => (
              <View key={index} style={[styles.tipCard, { borderLeftColor: tip.priority === 'high' ? '#ef4444' : '#f59e0b' }]}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                  <Text style={{ fontSize: 24, marginRight: 12 }}>{tip.icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.avoidTitle, { fontSize: getFontSize(16) }]}>
                      {tip.category}
                      {tip.priority === 'high' && <Text style={{ color: '#ef4444' }}> (Priority)</Text>}
                    </Text>
                    <Text style={[styles.avoidDescription, { fontSize: getFontSize(14) }]}>
                      {tip.tip}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Account Progress */}
        {!isEditing && (
          <>
            <Text style={[styles.sectionTitle, { fontSize: getFontSize(18) }]}>Your Progress</Text>
            <View style={styles.statsContainer}>
              <View style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: '#22c55e20' }]}>
                  <Text style={styles.statIconEmoji}>⭐</Text>
                </View>
                <Text style={[styles.statNumber, { fontSize: getFontSize(18) }]}>
                  {user.frailtyScore ?? 0}
                </Text>
                <Text style={[styles.statLabel, { fontSize: getFontSize(12) }]}>Wellness Score</Text>
              </View>

              <View style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: '#3b82f620' }]}>
                  <Text style={styles.statIconEmoji}>🎯</Text>
                </View>
                <Text style={[styles.statNumber, { fontSize: getFontSize(18) }]}>
                  {user.completedGoals ?? 0}/{user.weeklyGoals ?? 0}
                </Text>
                <Text style={[styles.statLabel, { fontSize: getFontSize(12) }]}>Weekly Goals</Text>
              </View>

              <View style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: '#f59e0b20' }]}>
                  <Text style={styles.statIconEmoji}>🔥</Text>
                </View>
                <Text style={[styles.statNumber, { fontSize: getFontSize(18) }]}>
                  {user.streakDays ?? 0}
                </Text>
                <Text style={[styles.statLabel, { fontSize: getFontSize(12) }]}>Day Streak</Text>
              </View>
            </View>
          </>
        )}

        {/* Help Section */}
        {!isEditing && (
          <View style={styles.helpContainer}>
            <View style={styles.helpIcon}>
              <Text style={styles.helpIconEmoji}>📞</Text>
            </View>
            <Text style={[styles.helpTitle, { fontSize: getFontSize(16) }]}>Need Help?</Text>
            <Text style={[styles.helpText, { fontSize: getFontSize(14) }]}>
              Call us at <Text style={{ fontWeight: '700' }}>1800 LIVEWELL</Text>{'\n'}
              Monday to Friday, 9 AM to 5 PM
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Fixed Bottom Buttons */}
      {isEditing && (
        <View style={styles.bottomButtonContainer}>
          <TouchableOpacity 
            style={[styles.bottomButton, styles.cancelButton]} 
            onPress={handleCancel}
          >
            <Text style={[styles.bottomButtonText, { fontSize: getFontSize(16) }]}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.bottomButton, styles.saveButton]} 
            onPress={handleSave}
          >
            <Text style={[styles.bottomButtonText, { fontSize: getFontSize(16) }]}>Save Changes</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};

export default ProfileScreen;