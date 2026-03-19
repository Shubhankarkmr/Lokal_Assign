import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SPACING } from '../../../constants/theme';
import { useTheme } from '../../../hooks/useTheme';
import { useSongOptionsStore } from '../../../store/useSongOptionsStore';
import { Song } from '../../../types';

interface SongListItemProps {
  song: Song;
  onPress: () => void;
  isPlaying?: boolean;
}

const SongListItem: React.FC<SongListItemProps> = ({ song, onPress, isPlaying }) => {
  const imageUrl = song.image?.[0]?.url; // Use smaller for list
  const { openOptions } = useSongOptionsStore();
  const colors = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const durationStr = song.duration ? `${Math.floor(parseInt(song.duration) / 60)}:${(parseInt(song.duration) % 60).toString().padStart(2, '0')} mins` : '';

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <Image source={{ uri: imageUrl }} style={styles.image} />
      <View style={styles.content}>
        <Text style={[styles.title, isPlaying && styles.activeText]} numberOfLines={1}>{song.name}</Text>
        <Text style={styles.artist} numberOfLines={1}>
           {typeof song.primaryArtists === 'string' ? song.primaryArtists : song.primaryArtists?.[0]?.name}  |  {durationStr}
        </Text>
      </View>
      <TouchableOpacity onPress={onPress} style={{ padding: 8 }}>
        <Ionicons name="play-circle" size={32} color={colors.primary} />
      </TouchableOpacity>
      <TouchableOpacity onPress={() => openOptions(song)} style={{ padding: 8 }}>
        <Ionicons name="ellipsis-vertical" size={20} color={colors.textSecondary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.s,
    marginBottom: SPACING.s,
  },
  image: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  content: {
    flex: 1,
    marginLeft: SPACING.m,
    justifyContent: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  activeText: {
    color: colors.primary,
  },
  artist: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});

export default SongListItem;
