import React, { useMemo } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { SPACING } from '../../../constants/theme';
import { useTheme } from '../../../hooks/useTheme';

interface SimpleArtist {
  name: string;
  image: string;
}

interface ArtistAvatarProps {
  artist: SimpleArtist; 
  onPress: () => void;
}

// Temporary type for artist derived from search result if needed, 
// strictly defined in types/index.ts usually. 
// For now, let's assume we map Song to Artist strictly or use Artist type.
// The search API returns Songs, not Artists directly mostly. 
// We might simulate Artist from song data for the "Artists" tab or use a proper Artist endpoint if available.
// The prompted API only has search/songs.
// Strategy: Extract artist from song.


const ArtistAvatar: React.FC<ArtistAvatarProps> = ({ artist, onPress }) => {
  const colors = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <Image source={{ uri: artist.image }} style={styles.image} />
      <Text style={styles.name} numberOfLines={1}>{artist.name}</Text>
    </TouchableOpacity>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    alignItems: 'center',
    marginRight: SPACING.m,
    width: 80,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surface,
    marginBottom: SPACING.s,
  },
  name: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.text,
    textAlign: 'center',
  },
});

export default ArtistAvatar;
