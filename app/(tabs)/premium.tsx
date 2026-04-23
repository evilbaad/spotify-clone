import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/theme';

interface Plan {
  id: 'free' | 'individual' | 'duo' | 'family';
  name: string;
  price: string;
  tagline: string;
  features: string[];
  accent: readonly [string, string];
  popular?: boolean;
}

const plans: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    tagline: 'Basic listening with ads',
    accent: ['#535353', '#2a2a2a'] as const,
    features: [
      'Ad-supported playback',
      'Shuffle play only on mobile',
      'Basic audio quality',
      'Limited skips',
    ],
  },
  {
    id: 'individual',
    name: 'Premium Individual',
    price: '$10.99',
    tagline: '1 account, full access',
    accent: ['#1DB954', '#0D7A37'] as const,
    popular: true,
    features: [
      'Ad-free music listening',
      'Download to listen offline',
      'Play songs in any order',
      'High quality audio',
      'Listen with friends in real time',
    ],
  },
  {
    id: 'duo',
    name: 'Premium Duo',
    price: '$14.99',
    tagline: '2 accounts, 1 address',
    accent: ['#AF2896', '#509BF5'] as const,
    features: [
      '2 Premium accounts',
      'Duo Mix: a playlist for two',
      'Ad-free music listening',
      'Play anywhere — even offline',
      'Make and share playlists',
    ],
  },
  {
    id: 'family',
    name: 'Premium Family',
    price: '$16.99',
    tagline: 'Up to 6 accounts',
    accent: ['#F037A5', '#FA8A25'] as const,
    features: [
      'Up to 6 Premium accounts',
      'Block explicit music',
      'Family Mix playlist',
      'Ad-free music listening',
      'Individual profiles',
    ],
  },
];

export default function PremiumScreen() {
  const [selected, setSelected] = useState<Plan['id']>('individual');

  const handleSubscribe = (plan: Plan) => {
    if (plan.id === 'free') {
      Alert.alert("You're on Free", 'This is the default plan.');
      return;
    }
    Alert.alert(
      `Start ${plan.name}`,
      `Thanks! ${plan.name} (${plan.price}/month) would be activated here via your payment provider.`,
      [{ text: 'OK' }]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 140 }}
      >
        <LinearGradient
          colors={['#1DB954', '#0E7A37', Colors.dark.background]}
          style={styles.hero}
        >
          <View style={styles.logoRow}>
            <Ionicons name="musical-notes" size={18} color="#fff" />
            <Text style={styles.logoText}>Noila Premium</Text>
          </View>
          <Text style={styles.heroTitle}>
            Listen without limits.{'\n'}Try 1 month free.
          </Text>
          <Text style={styles.heroSub}>
            Only $10.99/month after. Cancel anytime.
          </Text>
          <TouchableOpacity
            style={styles.ctaBtn}
            onPress={() => handleSubscribe(plans[1])}
            activeOpacity={0.85}
          >
            <Text style={styles.ctaText}>GET PREMIUM FREE</Text>
          </TouchableOpacity>
        </LinearGradient>

        <View style={styles.benefitsRow}>
          <Text style={styles.sectionTitle}>Why go Premium?</Text>
          {[
            { icon: 'volume-mute', label: 'Zero ads — music without interruption' },
            { icon: 'download', label: 'Download to listen offline' },
            { icon: 'play-skip-forward', label: 'Play any song, any order' },
            { icon: 'musical-notes', label: 'High-quality audio streaming' },
            { icon: 'people', label: 'Listen with friends in real time' },
          ].map(b => (
            <View key={b.label} style={styles.benefitRow}>
              <View style={styles.benefitIconWrap}>
                <Ionicons
                  name={b.icon as any}
                  size={20}
                  color={Colors.dark.primary}
                />
              </View>
              <Text style={styles.benefitText}>{b.label}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Choose your plan</Text>
        {plans.map(plan => {
          const active = selected === plan.id;
          return (
            <TouchableOpacity
              key={plan.id}
              activeOpacity={0.85}
              onPress={() => setSelected(plan.id)}
              style={[
                styles.card,
                active && { borderColor: Colors.dark.primary },
              ]}
            >
              <LinearGradient
                colors={plan.accent}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.cardHeader}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardName}>{plan.name}</Text>
                  <Text style={styles.cardTagline}>{plan.tagline}</Text>
                </View>
                <View style={styles.priceWrap}>
                  <Text style={styles.cardPrice}>{plan.price}</Text>
                  {plan.id !== 'free' && (
                    <Text style={styles.cardPriceSub}>/month</Text>
                  )}
                </View>
                {plan.popular && (
                  <View style={styles.popularBadge}>
                    <Text style={styles.popularText}>POPULAR</Text>
                  </View>
                )}
              </LinearGradient>

              <View style={styles.cardBody}>
                {plan.features.map(f => (
                  <View key={f} style={styles.featureRow}>
                    <Ionicons
                      name="checkmark-circle"
                      size={18}
                      color={Colors.dark.primary}
                    />
                    <Text style={styles.featureText}>{f}</Text>
                  </View>
                ))}
                <TouchableOpacity
                  style={[
                    styles.planBtn,
                    plan.id === 'free' && styles.planBtnSecondary,
                  ]}
                  onPress={() => handleSubscribe(plan)}
                  activeOpacity={0.85}
                >
                  <Text
                    style={[
                      styles.planBtnText,
                      plan.id === 'free' && styles.planBtnTextSecondary,
                    ]}
                  >
                    {plan.id === 'free' ? 'CURRENT PLAN' : 'GET ' + plan.name.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        })}

        <Text style={styles.disclaimer}>
          Offer only available if you haven&apos;t tried Premium before. Terms apply.
          Cancel anytime, effective end of billing period.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  hero: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  logoText: { color: '#fff', fontWeight: '700', fontSize: 14, letterSpacing: 0.5 },
  heroTitle: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '900',
    lineHeight: 38,
    marginBottom: 12,
  },
  heroSub: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    marginBottom: 24,
  },
  ctaBtn: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 28,
  },
  ctaText: {
    color: '#000',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 28,
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  benefitsRow: { marginTop: 8 },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 14,
  },
  benefitIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(29, 185, 84, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitText: { color: '#fff', fontSize: 14, flex: 1, fontWeight: '500' },
  card: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: Colors.dark.surface,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  cardHeader: {
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  cardName: { color: '#fff', fontSize: 18, fontWeight: '800' },
  cardTagline: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    marginTop: 2,
  },
  priceWrap: { alignItems: 'flex-end' },
  cardPrice: { color: '#fff', fontSize: 22, fontWeight: '900' },
  cardPriceSub: { color: 'rgba(255,255,255,0.8)', fontSize: 11 },
  popularBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#000',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  popularText: { color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  cardBody: { padding: 18 },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    gap: 10,
  },
  featureText: { color: '#fff', fontSize: 13, flex: 1 },
  planBtn: {
    marginTop: 14,
    backgroundColor: Colors.dark.primary,
    paddingVertical: 12,
    borderRadius: 24,
    alignItems: 'center',
  },
  planBtnSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.dark.textSecondary,
  },
  planBtnText: { color: '#000', fontWeight: '800', fontSize: 12, letterSpacing: 1 },
  planBtnTextSecondary: { color: Colors.dark.textSecondary },
  disclaimer: {
    color: Colors.dark.textMuted,
    fontSize: 11,
    lineHeight: 16,
    paddingHorizontal: 20,
    marginTop: 16,
  },
});
