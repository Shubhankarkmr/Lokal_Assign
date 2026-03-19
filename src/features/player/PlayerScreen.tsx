import React, { useMemo } from 'react';
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
// Standard slider not in Expo? Expo has no native slider in core anymore.
// We will use a simple custom implementation or just a progress bar for now since we cannot easily add native modules without config pending prebuild.
// Actually `react-native` has no Slider anymore.
// We'll simulate a slider or use a library if available. 
// Given "Perfect execution" request, we should probably assume we can create a simple one or the user adds `react-native-community/slider`.
// Let's verify `package.json` - it was NOT in dependencies. 
// We will create a custom slider using View to avoid adding native dependencies mid-flight if possible, 
// OR simpler: use a simple styled view progress bar with touch support.

import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { RepeatMode, useProgress } from 'react-native-track-player';
import { SPACING } from '../../constants/theme';
import { useTheme } from '../../hooks/useTheme';
import AudioService from '../../services/AudioService';
import { useLibraryStore } from '../../store/useLibraryStore';
import { usePlayerStore } from '../../store/usePlayerStore';
import { useQueueStore } from '../../store/useQueueStore';
import { useSongOptionsStore } from '../../store/useSongOptionsStore';

const { width } = Dimensions.get('window');

const PlayerScreen = () => {
    const { currentTrack, isPlaying, repeatMode, setRepeatMode, isShuffleMode, toggleShuffleMode } = usePlayerStore();
    const navigation = useNavigation();
    const { position, duration } = useProgress();
    const { playSong, playPlaylist, queue } = useQueueStore();
    const { isFavorite, toggleFavorite } = useLibraryStore();
    const { openOptions } = useSongOptionsStore();
    const colors = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    
    // Formatting helper
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const togglePlay = () => {
        if (isPlaying) AudioService.pause();
        else AudioService.play();
    };

    const handleNext = () => AudioService.skipToNext();
    const handlePrev = () => AudioService.skipToPrevious();

    const onSeek = (val: number) => {
        AudioService.seekTo(val * duration);
    };

    if (!currentTrack) return <View style={styles.container}><Text>No Track Playing</Text></View>;

    const imageUrl = currentTrack.image?.[currentTrack.image.length - 1]?.url;
    const isFav = isFavorite(currentTrack.id);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="chevron-down" size={30} color={colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Now Playing</Text>
                <TouchableOpacity onPress={() => currentTrack && openOptions(currentTrack)}>
                   <Ionicons name="ellipsis-horizontal" size={24} color={colors.text} />
                </TouchableOpacity>
            </View>

            <View style={styles.artworkContainer}>
                <Image source={{ uri: imageUrl }} style={styles.artwork} />
            </View>

            <View style={styles.infoContainer}>
                <View style={{flex: 1}}>
                    <Text style={styles.title} numberOfLines={1}>{currentTrack.name}</Text>
                    <Text style={styles.artist} numberOfLines={1}>
                        {typeof currentTrack.primaryArtists === 'string' ? currentTrack.primaryArtists : currentTrack.primaryArtists?.[0]?.name}
                    </Text>
                </View>
                <TouchableOpacity onPress={() => toggleFavorite(currentTrack)}>
                    <Ionicons name={isFav ? "heart" : "heart-outline"} size={28} color={isFav ? colors.primary : colors.text} />
                </TouchableOpacity>
            </View>

            {/* Slider Replacement */}
            <TouchableOpacity 
                style={styles.progressContainer} 
                activeOpacity={1}
                onPress={(e) => {
                    const { locationX } = e.nativeEvent;
                    const percent = locationX / (width - 64); // width - paddingHorizontal*2
                    const seekTime = percent * duration;
                    AudioService.seekTo(seekTime);
                }}
            >
                <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: `${(position / duration) * 100}%` }]} />
                </View>
                <View style={styles.timeContainer}>
                    <Text style={styles.timeText}>{formatTime(position)}</Text>
                    <Text style={styles.timeText}>{formatTime(duration)}</Text>
                </View>
            </TouchableOpacity>

            <View style={styles.controlsContainer}>
                <TouchableOpacity onPress={toggleShuffleMode}>
                    <Ionicons name="shuffle" size={24} color={isShuffleMode ? colors.primary : colors.textSecondary} />
                </TouchableOpacity>
                
                <TouchableOpacity onPress={handlePrev}>
                    <Ionicons name="play-skip-back" size={35} color={colors.text} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.playButton} onPress={togglePlay}>
                    <Ionicons name={isPlaying ? "pause" : "play"} size={40} color={colors.white} />
                </TouchableOpacity>

                <TouchableOpacity onPress={handleNext}>
                    <Ionicons name="play-skip-forward" size={35} color={colors.text} />
                </TouchableOpacity>

                <TouchableOpacity onPress={() => {
                    const modes = [RepeatMode.Off, RepeatMode.Queue, RepeatMode.Track];
                    const nextIndex = (modes.indexOf(repeatMode) + 1) % modes.length;
                    setRepeatMode(modes[nextIndex]);
                }}>
                    {/* Add a small indicator for Repeat One if possible, or just color */}
                    <View>
                        <Ionicons name="repeat" size={24} color={repeatMode !== RepeatMode.Off ? colors.primary : colors.textSecondary} />
                        {repeatMode === RepeatMode.Track && (
                            <Text style={{ position: 'absolute', top: 4, right: -4, fontSize: 10, fontWeight: 'bold', color: colors.primary }}>1</Text>
                        )}
                    </View>
                </TouchableOpacity>
            </View>

            <View style={styles.footer}>
                <TouchableOpacity style={styles.footerItem}>
                     <Ionicons name="list" size={20} color={colors.textSecondary} />
                     <Text style={styles.footerText}>Queue</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: SPACING.m,
        paddingTop: SPACING.m,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
    },
    artworkContainer: {
        alignItems: 'center',
        marginTop: SPACING.xl,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 8,
        },
        shadowOpacity: 0.30,
        shadowRadius: 10,
        elevation: 10,
    },
    artwork: {
        width: width - 64,
        height: width - 64,
        borderRadius: 24,
        backgroundColor: colors.surface,
    },
    infoContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: SPACING.xl,
        marginTop: SPACING.xl,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.text,
        width: 250,
    },
    artist: {
        fontSize: 16,
        color: colors.textSecondary,
        marginTop: 4,
    },
    progressContainer: {
        marginTop: SPACING.xl,
        paddingHorizontal: SPACING.xl,
    },
    progressBar: {
        height: 4,
        backgroundColor: colors.border,
        borderRadius: 2,
    },
    progressFill: {
        height: '100%',
        backgroundColor: colors.primary,
        borderRadius: 2,
    },
    timeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: SPACING.s,
    },
    timeText: {
        fontSize: 12,
        color: colors.textSecondary,
    },
    controlsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center', // Center vertically
        paddingHorizontal: SPACING.xl,
        marginTop: SPACING.xl, // Adjusted spacing
    },
    playButton: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        // Make it visually centered relative to others
        marginTop: 0, 
    },
    footer: {
        marginTop: 'auto',
        marginBottom: SPACING.xl,
        alignItems: 'center',
    },
    footerItem: {
        alignItems: 'center',
    },
    footerText: {
        fontSize: 12,
        color: colors.textSecondary,
        marginTop: 4,
    }
});

export default PlayerScreen;
