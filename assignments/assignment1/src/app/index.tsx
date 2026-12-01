import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View style={styles.brandContainer}>
            <Text style={styles.appName}>CampusStore</Text>
            <Text style={styles.tagline}>Ready for your next class</Text>
          </View>

          <View style={styles.badge}>
            <Text style={styles.badgeText}>🎓</Text>
          </View>
        </View>

        <View style={styles.locationRow}>
          <Text style={styles.locationIcon}>📍</Text>
          <View style={styles.locationDetails}>
            <Text style={styles.locationTitle}>Main Campus • North Quad</Text>
            <Text style={styles.locationSubtitle}>
              Student Commons & Hostel Pickup
            </Text>
          </View>
        </View>
      </View>

      {/* Search Area */}
      <View style={styles.searchSection}>
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search notebooks, snacks, study gear, bottles..."
            placeholderTextColor="#64748B"
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            accessibilityLabel="Search campus essentials"
          />
        </View>
      </View>

      {/* Scrollable Category Intro */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <View style={styles.categorySection}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionIntro}>
            Browse campus essentials picked for student life — from stationery
            and study gear to snacks, insulated bottles, and room basics.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  header: {
    backgroundColor: '#0F3D3E',
    marginHorizontal: 16,
    marginTop: 8,
    paddingHorizontal: 18,
    paddingVertical: 18,
    borderRadius: 18,
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  brandContainer: {
    flex: 1,
    paddingRight: 12,
  },

  appName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  tagline: {
    fontSize: 14,
    fontWeight: '500',
    color: '#CCFBF1',
    marginTop: 4,
  },

  badge: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#134E4A',
    justifyContent: 'center',
    alignItems: 'center',
  },

  badgeText: {
    fontSize: 22,
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },

  locationIcon: {
    fontSize: 18,
    marginRight: 10,
  },

  locationDetails: {
    flex: 1,
  },

  locationTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  locationSubtitle: {
    fontSize: 12,
    color: '#CCFBF1',
    marginTop: 2,
  },

  searchSection: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
  },

  searchIcon: {
    fontSize: 16,
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
    paddingVertical: 0,
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 90,
  },

  categorySection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 18,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
  },

  sectionIntro: {
    fontSize: 14,
    lineHeight: 21,
    color: '#475569',
    marginTop: 8,
  },
});
