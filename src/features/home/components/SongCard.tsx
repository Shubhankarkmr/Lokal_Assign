import React, { useMemo } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { SPACING } from '../../../constants/theme';
import { useTheme } from '../../../hooks/useTheme';
import { Song } from '../../../types';

interface SongCardProps {
  song: Song;
  onPress: () => void;
}

const WIDTH = 140;

const SongCard: React.FC<SongCardProps> = ({ song, onPress }) => {
  const imageUrl = song.image?.[song.image.length - 1]?.url;
  const colors = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <Image source={{ uri: imageUrl }} style={styles.image} />
      <Text style={styles.title} numberOfLines={1}>{song.name}</Text>
      <Text style={styles.artist} numberOfLines={1}>
        {typeof song.primaryArtists === 'string' ? song.primaryArtists : song.primaryArtists?.[0]?.name}
      </Text>
    </TouchableOpacity>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    width: WIDTH,
    marginRight: SPACING.m,
  },
  image: {
    width: WIDTH,
    height: WIDTH,
    borderRadius: 12,
    backgroundColor: colors.surface,
    marginBottom: SPACING.s,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  artist: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
});

export default SongCard;
