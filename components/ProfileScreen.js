// screens/ProfileScreen.js
import { useState } from 'react';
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

const ProfileScreen = ({ user, onUpdateUser, onLogout, onBack }) => {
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

  const API_BASE_URL = 'https://mws-apim-test-01.azure-api.net/v1';
  const subscriptionKey = process.env.EXPO_PUBLIC_APIM_KEY;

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

  console.log(user)

  const getFontSize = (baseSize) => {
    const multiplier = fontSize === 'extra-large' ? 1.4 : fontSize === 'large' ? 1.2 : 1;
    return baseSize * multiplier;
  };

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
      // NOTE: if your backend expects profileV2 or fullName/emailAddress change here
      const payload = {
        emailAddress: editedProfile.email,
        passkey: user.passkey || user.password || 'mySecurePass123',
        profile: editedProfile,
      };

      await updateProfileAPI(payload);

      if (onUpdateUser) onUpdateUser({ ...user, ...editedProfile });

      setIsEditing(false);
      Platform.OS === 'web'
        ? window.alert('Your profile has been updated!')
        : Alert.alert('Success', 'Your profile has been updated!');
    } catch (err) {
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

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8f9fa' }}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>My Profile</Text>
      </View>

      <ScrollView style={{ padding: 20 }} showsVerticalScrollIndicator={false}>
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

          <Text style={styles.avoidTitle}>{user.name || 'User'}</Text>
          <Text style={styles.avoidDescription}>{user.email}</Text>

          {!isEditing ? (
            <TouchableOpacity style={[styles.joinButton, { marginTop: 16 }]} onPress={() => setIsEditing(true)}>
              <Text style={styles.joinButtonText}>Edit Profile</Text>
            </TouchableOpacity>
          ) : (
            <View style={[styles.rowSpace, { marginTop: 16 }]}>
              <TouchableOpacity style={[styles.joinButton, styles.cancelBtn]} onPress={handleCancel}>
                <Text style={styles.joinButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.joinButton, styles.saveBtn]} onPress={handleSave}>
                <Text style={styles.joinButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Personal Information */}
        <View style={styles.eventCard}>
          <Text style={styles.eventTitle}>Personal Information</Text>

          {isEditing ? (
            <View>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Full Name *</Text>
                <TextInput style={styles.textInput} value={editedProfile.name} onChangeText={(t) => setEditedProfile(p => ({...p, name: t}))} placeholder="Enter your full name" />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Email Address *</Text>
                <TextInput style={styles.textInput} value={editedProfile.email} onChangeText={(t) => setEditedProfile(p => ({...p, email: t}))} placeholder="Enter your email" keyboardType="email-address" />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Phone Number</Text>
                <TextInput style={styles.textInput} value={editedProfile.phoneNumber} onChangeText={(t) => setEditedProfile(p => ({...p, phoneNumber: t}))} placeholder="Enter your phone number" keyboardType="phone-pad" />
              </View>

              <View style={styles.flexRow}>
                <View style={[styles.inputContainer, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>Age</Text>
                  <TextInput style={styles.textInput} value={editedProfile.age?.toString()} onChangeText={(t) => setEditedProfile(p => ({...p, age: t}))} placeholder="Age" keyboardType="numeric" />
                </View>

                <View style={[styles.inputContainer, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>Height (cm)</Text>
                  <TextInput style={styles.textInput} value={editedProfile.height?.toString()} onChangeText={(t) => setEditedProfile(p => ({...p, height: t}))} placeholder="Height" keyboardType="numeric" />
                </View>

                <View style={[styles.inputContainer, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>Weight (kg)</Text>
                  <TextInput style={styles.textInput} value={editedProfile.weight?.toString()} onChangeText={(t) => setEditedProfile(p => ({...p, weight: t}))} placeholder="Weight" keyboardType="numeric" />
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.eventDetails}>
              <Text style={styles.eventDetail}>👤 Name: {user.name || 'Not provided'}</Text>
              <Text style={styles.eventDetail}>📧 Email: {user.email}</Text>
              <Text style={styles.eventDetail}>📱 Phone: {user.phoneNumber || 'Not provided'}</Text>
              <Text style={styles.eventDetail}>🎂 Age: {user.age || 'Not provided'}</Text>
              <Text style={styles.eventDetail}>📏 Height: {user.height ? `${user.height} cm` : 'Not provided'}</Text>
              <Text style={styles.eventDetail}>⚖️ Weight: {user.weight ? `${user.weight} kg` : 'Not provided'}</Text>
            </View>
          )}
        </View>

        {/* Health Information */}
        <View style={styles.eventCard}>
          <Text style={styles.eventTitle}>Health Information</Text>

          {isEditing ? (
            <View>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Exercise Level</Text>
                <View style={styles.wrapRow}>
                  {['sedentary', 'light', 'moderate', 'active'].map((level) => (
                    <TouchableOpacity
                      key={level}
                      style={[styles.optionButton, editedProfile.exerciseLevel === level && styles.optionButtonActive]}
                      onPress={() => setEditedProfile(p => ({...p, exerciseLevel: level}))}
                    >
                      <Text style={[styles.optionButtonText, editedProfile.exerciseLevel === level && styles.optionButtonTextActive]}>
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Medical Conditions</Text>
                <View style={styles.wrapRow}>
                  {['diabetes', 'arthritis', 'osteoporosis', 'heart_disease', 'hypertension', 'none'].map((condition) => {
                    const checked = editedProfile.medicalConditions.includes(condition);
                    return (
                      <TouchableOpacity
                        key={condition}
                        style={[styles.checkboxOption, checked && styles.checkboxOptionActive]}
                        onPress={() => updateArrayField('medicalConditions', condition, !checked)}
                      >
                        <Text style={[styles.checkboxOptionText, checked && styles.checkboxOptionTextActive]}>
                          {condition.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Fall History</Text>
                <View style={styles.wrapRow}>
                  {['no', 'yes'].map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[styles.optionButton, editedProfile.fallHistory === option && styles.optionButtonActive]}
                      onPress={() => setEditedProfile(p => ({...p, fallHistory: option}))}
                    >
                      <Text style={[styles.optionButtonText, editedProfile.fallHistory === option && styles.optionButtonTextActive]}>
                        {option === 'no' ? 'No Falls' : 'Had Falls'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Mobility Aids</Text>
                <View style={styles.wrapRow}>
                  {['none', 'cane', 'walker', 'wheelchair'].map((aid) => {
                    const checked = editedProfile.mobilityAids.includes(aid);
                    return (
                      <TouchableOpacity
                        key={aid}
                        style={[styles.checkboxOption, checked && styles.checkboxOptionActive]}
                        onPress={() => updateArrayField('mobilityAids', aid, !checked)}
                      >
                        <Text style={[styles.checkboxOptionText, checked && styles.checkboxOptionTextActive]}>
                          {aid.charAt(0).toUpperCase() + aid.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.eventDetails}>
              <Text style={styles.eventDetail}>💪 Exercise Level: {user.exerciseLevel ? user.exerciseLevel.charAt(0).toUpperCase() + user.exerciseLevel.slice(1) : 'Not specified'}</Text>
              <Text style={styles.eventDetail}>🏥 Medical Conditions: {user.medicalConditions && user.medicalConditions.length > 0 ? user.medicalConditions.join(', ').replace(/\b\w/g, (l) => l.toUpperCase()) : 'None reported'}</Text>
              <Text style={styles.eventDetail}>⚠️ Fall History: {user.fallHistory === 'yes' ? 'Has experienced falls' : 'No recent falls'}</Text>
              <Text style={styles.eventDetail}>🦯 Mobility Aids: {user.mobilityAids && user.mobilityAids.length > 0 ? user.mobilityAids.join(', ').replace(/\b\w/g, (l) => l.toUpperCase()) : 'None used'}</Text>
            </View>
          )}
        </View>

        {/* Personalized Health Tips */}
        {!isEditing && personalizedTips.length > 0 && (
          <View style={styles.eventCard}>
            <Text style={styles.eventTitle}>Your Personalized Health Tips</Text>
            <Text style={[styles.avoidDescription, { marginBottom: 16, textAlign: 'center' }]}>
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
                    <Text style={styles.avoidDescription}>{tip.tip}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Emergency Contact */}
        {!isEditing && (
          <View style={styles.eventCard}>
            <Text style={styles.eventTitle}>Emergency Contact</Text>
            <View style={styles.eventDetails}>
              <Text style={styles.eventDetail}>👨‍⚕️ Emergency Contact: {user.emergencyContact?.name || 'Not provided'}</Text>
              <Text style={styles.eventDetail}>📞 Emergency Phone: {user.emergencyContact?.phone || 'Not provided'}</Text>
            </View>
          </View>
        )}

        {/* Account Progress */}
        {!isEditing && (
          <>
            <Text style={styles.sectionTitle}>Your Progress</Text>
            <View style={styles.statsContainer}>
              <View style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: '#22c55e20' }]}><Text style={styles.statIconEmoji}>⭐</Text></View>
                <Text style={styles.statNumber}>{user.frailtyScore ?? 0}</Text>
                <Text style={styles.statLabel}>Wellness Score</Text>
              </View>

              <View style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: '#3b82f620' }]}><Text style={styles.statIconEmoji}>🎯</Text></View>
                <Text style={styles.statNumber}>{user.completedGoals ?? 0}/{user.weeklyGoals ?? 0}</Text>
                <Text style={styles.statLabel}>Weekly Goals</Text>
              </View>

              <View style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: '#f59e0b20' }]}><Text style={styles.statIconEmoji}>🔥</Text></View>
                <Text style={styles.statNumber}>{user.streakDays ?? 0}</Text>
                <Text style={styles.statLabel}>Day Streak</Text>
              </View>
            </View>
          </>
        )}

        {/* Help Section */}
        {!isEditing && (
          <View style={styles.helpContainer}>
            <View style={styles.helpIcon}><Text style={styles.helpIconEmoji}>📞</Text></View>
            <Text style={styles.helpTitle}>Need Help?</Text>
            <Text style={styles.helpText}>
              Call us at <Text style={{ fontWeight: '700' }}>1800 LIVEWELL</Text>{'\n'}
              Monday to Friday, 9 AM to 5 PM
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, backgroundColor: '#fff', alignItems: 'center' },
  backText: { fontSize: 18 },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  logoutText: { fontSize: 18, color: 'red' },

  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  sectionDescription: { color: '#666', marginBottom: 16 },

  eventCard: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: '#eee' },
  avatarCircle: { backgroundColor: '#22c55e', borderRadius: 40, width: 80, height: 80, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarLetter: { color: '#fff', fontWeight: '700' },
  avoidTitle: { fontSize: 20, fontWeight: '700', marginTop: 8 },
  avoidDescription: { color: '#666', marginTop: 4 },

  joinButton: { backgroundColor: '#22c55e', padding: 12, borderRadius: 8, minWidth: 120 },
  joinButtonText: { color: '#fff', textAlign: 'center', fontWeight: '600' },
  cancelBtn: { backgroundColor: '#6b7280' },
  saveBtn: { backgroundColor: '#22c55e' },

  rowSpace: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  flexRow: { flexDirection: 'row', justifyContent: 'space-between' },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap' },

  eventTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  eventDetails: { marginTop: 8 },
  eventDetail: { marginBottom: 6, color: '#333' },

  inputContainer: { marginBottom: 12 },
  inputLabel: { fontWeight: '600', marginBottom: 6 },
  textInput: { borderWidth: 1, borderColor: '#e6e6e6', borderRadius: 8, padding: 10, backgroundColor: '#fff' },

  optionButton: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, paddingVertical: 8, paddingHorizontal: 12, marginRight: 8, marginBottom: 8 },
  optionButtonActive: { backgroundColor: '#22c55e', borderColor: '#22c55e' },
  optionButtonText: { color: '#333' },
  optionButtonTextActive: { color: '#fff' },

  checkboxOption: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, paddingVertical: 8, paddingHorizontal: 12, marginRight: 8, marginBottom: 8 },
  checkboxOptionActive: { backgroundColor: '#22c55e', borderColor: '#22c55e' },
  checkboxOptionText: { color: '#333' },
  checkboxOptionTextActive: { color: '#fff' },

  tipCard: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 12, borderLeftWidth: 4, borderLeftColor: '#f59e0b' },

  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  statCard: { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 12, marginRight: 12, alignItems: 'center', borderWidth: 1, borderColor: '#eee' },
  statIcon: { borderRadius: 30, width: 60, height: 60, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  statIconEmoji: { fontSize: 22 },
  statNumber: { fontSize: 18, fontWeight: '700' },
  statLabel: { color: '#666', fontSize: 12 },

  helpContainer: { backgroundColor: '#f0fdf4', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  helpIcon: { backgroundColor: '#fff', padding: 12, borderRadius: 30, marginBottom: 8 },
  helpIconEmoji: { fontSize: 20 },
  helpTitle: { fontWeight: '700', fontSize: 16, marginBottom: 6 },
  helpText: { color: '#555', textAlign: 'center' },
});

export default ProfileScreen;