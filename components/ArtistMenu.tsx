import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Image,
  Share,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
import { useFollow } from '@/contexts/FollowContext';

interface ArtistMenuProps {
  visible: boolean;
  onClose: () => void;
  artist: {
    id: string;
    name: string;
    image: string;
    genre?: string;
  } | null;
}

export default function ArtistMenu({ visible, onClose, artist }: ArtistMenuProps) {
  const router = useRouter();
  const { isFollowing, toggleFollow } = useFollow();

  if (!artist) return null;

  const following = isFollowing(artist.id);

  const handleToggleFollow = () => {
    toggleFollow(artist.id);
    onClose();
  };

  const handleGoToArtist = () => {
    onClose();
    // give the modal a tick to close before navigating
    setTimeout(() => {
      router.push(`/artist/${artist.id}?name=${encodeURIComponent(artist.name)}`);
    }, 150);
  };

  const handleShare = async () => {
    onClose();
    try {
      await Share.share({
        message: `Check out ${artist.name} on Noila Music`,
        title: artist.name,
      });
    } catch {
      if (Platform.OS === 'web') {
        Alert.alert('Share', `Link copied for ${artist.name}`);
      }
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <View style={styles.sheet}>
              <View style={styles.handle} />
              <View style={styles.header}>
                <Image source={{ uri: artist.image }} style={styles.avatar} />
                <View style={styles.headerText}>
                  <Text style={styles.name} numberOfLines={1}>{artist.name}</Text>
                  <Text style={styles.subtitle}>Artist</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <TouchableOpacity style={styles.row} onPress={handleToggleFollow}>
                <Ionicons
                  name={following ? 'person-remove-outline' : 'person-add-outline'}
                  size={22}
                  color="#fff"
                />
                <Text style={styles.rowText}>
                  {following ? 'Unfollow' : 'Follow'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.row} onPress={handleGoToArtist}>
                <Ionicons name="person-outline" size={22} color="#fff" />
                <Text style={styles.rowText}>Go to artist page</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.row} onPress={handleShare}>
                <Ionicons name="share-social-outline" size={22} color="#fff" />
                <Text style={styles.rowText}>Share</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.row, styles.cancelRow]} onPress={onClose}>
                <Ionicons name="close" size={22} color={Colors.dark.textSecondary} />
                <Text style={[styles.rowText, { color: Colors.dark.textSecondary }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#282828',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 24,
    paddingTop: 8,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#555',
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#333',
  },
  headerText: { marginLeft: 14, flex: 1 },
  name: { color: '#fff', fontSize: 16, fontWeight: '700' },
  subtitle: { color: Colors.dark.textSecondary, fontSize: 13, marginTop: 2 },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#3a3a3a',
    marginHorizontal: 20,
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 18,
  },
  rowText: { color: '#fff', fontSize: 15, fontWeight: '500' },
  cancelRow: { marginTop: 4 },
});
