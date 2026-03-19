import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useMemo } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useProgress } from 'react-native-track-player';
import { SPACING } from '../../constants/theme';
import { useTheme } from '../../hooks/useTheme';
import AudioService from '../../services/AudioService';
import { usePlayerStore } from '../../store/usePlayerStore';

const MiniPlayer = () => {
  const { currentTrack, isPlaying, isBuffering } = usePlayerStore();
  const navigation = useNavigation<any>();
  const { position, duration } = useProgress();
  const colors = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  if (!currentTrack) return null;

  const togglePlay = () => {
    if (isPlaying) {
      AudioService.pause();
    } else {
      AudioService.play();
    }
  };

  const handlePress = () => {
    navigation.navigate('Player');
  };

  const progress = duration > 0 ? position / duration : 0;
  const imageUrl = currentTrack.image?.[0]?.link;

  return (
    <TouchableOpacity style={styles.container} onPress={handlePress} activeOpacity={0.9}>
        {/* Progress Bar Line */}
      <View style={styles.progressBarBackground}>
          <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
      </View>
      
      <View style={styles.content}>
        <Image source={{ uri: imageUrl }} style={styles.image} />
        <View style={styles.textContainer}>
          <Text style={styles.title} numberOfLines={1}>{currentTrack.name}</Text>
          <Text style={styles.artist} numberOfLines={1}>
             {typeof currentTrack.primaryArtists === 'string' ? currentTrack.primaryArtists : currentTrack.primaryArtists?.[0]?.name}
          </Text>
        </View>
        
        <TouchableOpacity onPress={togglePlay} style={styles.playButton} hitSlop={{top:10,bottom:10,left:10,right:10}}>
          {isBuffering ? (
              <ActivityIndicator size="small" color={colors.text} />
          ) : (
              <Ionicons name={isPlaying ? "pause" : "play"} size={24} color={colors.text} />
          )}
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 50, // Height of bottom tab bar approx 50-60
    left: 0,
    right: 0,
    backgroundColor: colors.surface, // Or a blur view
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: 0, 
    height: 60,
    justifyContent: 'center',
    zIndex: 100, // Ensure it's above tabs if placed in root
  },
  progressBarBackground: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 2,
      backgroundColor: colors.border,
  },
  progressBarFill: {
      height: '100%',
      backgroundColor: colors.primary,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.m,
    height: '100%',
  },
  image: {
    width: 40,
    height: 40,
    borderRadius: 4,
    backgroundColor: '#ddd',
  },
  textContainer: {
    flex: 1,
    marginLeft: SPACING.m,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  artist: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  playButton: {
    padding: SPACING.s,
  },
});

export default MiniPlayer;
