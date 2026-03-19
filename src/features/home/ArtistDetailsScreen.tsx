import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { searchSongs } from '../../api/saavnApi';
import { SPACING } from '../../constants/theme';
import { useTheme } from '../../hooks/useTheme';
import { usePlayerStore } from '../../store/usePlayerStore';
import { useQueueStore } from '../../store/useQueueStore';
import { Song } from '../../types';
import SongListItem from './components/SongListItem';

const ArtistDetailsScreen = () => {
    const navigation = useNavigation();
    const route = useRoute<any>();
    const { artistName, artistImage } = route.params;
    const [songs, setSongs] = useState<Song[]>([]);
    const [loading, setLoading] = useState(true);
    const { playPlaylist } = useQueueStore();
    const { setShuffleMode } = usePlayerStore();
    const colors = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    useEffect(() => {
        loadArtistSongs();
    }, [artistName]);

    const loadArtistSongs = async () => {
        setLoading(true);
        const results = await searchSongs(artistName);
        setSongs(results);
        setLoading(false);
    };

    const stats = useMemo(() => {
        const uniqueAlbums = new Set(songs.map(s => s.album?.id).filter(Boolean)).size;
        const totalDurationSec = songs.reduce((acc, s) => acc + (parseInt(s.duration || '0', 10)), 0);
        
        const hrs = Math.floor(totalDurationSec / 3600);
        const mins = Math.floor((totalDurationSec % 3600) / 60);
        const secs = totalDurationSec % 60;
        const durationStr = `${hrs > 0 ? hrs.toString().padStart(2, '0') + ':' : ''}${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')} mins`;

        return { albums: uniqueAlbums || 1, songs: songs.length, duration: durationStr };
    }, [songs]);

    const handleShufflePlay = () => {
        const shuffled = [...songs].sort(() => Math.random() - 0.5);
        setShuffleMode(true);
        playPlaylist(shuffled);
    };

    const handlePlay = () => {
        setShuffleMode(false);
        playPlaylist(songs);
    };

    const renderHeader = () => (
        <View style={styles.headerContainer}>
             <View style={styles.navBar}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>
                <View style={styles.navActions}>
                    <TouchableOpacity style={{ marginRight: SPACING.m }}>
                        <Ionicons name="search" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <TouchableOpacity>
                        <Ionicons name="ellipsis-horizontal" size={24} color={colors.text} />
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.profileSection}>
                <Image source={{ uri: artistImage }} style={styles.artistImage} />
                <Text style={styles.artistName}>{artistName}</Text>
                <Text style={styles.statsText}>
                    {stats.albums} Album  |  {stats.songs} Songs  |  {stats.duration}
                </Text>
            </View>

            <View style={styles.buttonsRow}>
                <TouchableOpacity style={styles.shuffleButton} onPress={handleShufflePlay}>
                    <Ionicons name="shuffle" size={20} color={colors.white} style={{ marginRight: 8 }} />
                    <Text style={styles.shuffleButtonText}>Shuffle</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.playButton} onPress={handlePlay}>
                     <Ionicons name="play-circle" size={20} color={colors.primary} style={{ marginRight: 8 }} />
                     <Text style={styles.playButtonText}>Play</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Songs</Text>
                <TouchableOpacity>
                    <Text style={styles.seeAllText}>See All</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={songs}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={{ paddingBottom: 100 }}
                    ListHeaderComponent={renderHeader}
                    renderItem={({ item }) => (
                        <View style={{ paddingHorizontal: SPACING.m }}>
                             <SongListItem song={item} onPress={() => playPlaylist(songs, songs.indexOf(item))} />
                        </View>
                    )}
                    ListEmptyComponent={
                        <View style={styles.centered}>
                            <Text style={styles.emptyText}>No songs found</Text>
                        </View>
                    }
                />
            )}
        </SafeAreaView>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    headerContainer: {
        paddingHorizontal: SPACING.m,
        marginBottom: SPACING.s,
    },
    navBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: SPACING.m,
    },
    navActions: {
        flexDirection: 'row',
    },
    profileSection: {
        alignItems: 'center',
        marginTop: SPACING.s,
        marginBottom: SPACING.l,
    },
    artistImage: {
        width: 180,
        height: 180,
        borderRadius: 24,
        marginBottom: SPACING.m,
        backgroundColor: colors.surface,
    },
    artistName: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.text,
        marginBottom: 8,
        textAlign: 'center',
    },
    statsText: {
        fontSize: 13,
        color: colors.textSecondary,
    },
    buttonsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: SPACING.l,
        gap: SPACING.m,
    },
    shuffleButton: {
        flex: 1,
        backgroundColor: colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 30,
        elevation: 3,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    shuffleButtonText: {
        color: colors.white,
        fontWeight: 'bold',
        fontSize: 16,
    },
    playButton: {
        flex: 1,
        backgroundColor: colors.surface, // Or a light orange if available in theme, strictly using surface for now or hardcode light orange if needed
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 30,
    },
    playButtonText: {
        color: colors.primary,
        fontWeight: 'bold',
        fontSize: 16,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.s,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.text,
    },
    seeAllText: {
        color: colors.primary,
        fontWeight: '600',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    centered: {
        alignItems: 'center',
        marginTop: SPACING.xl,
    },
    emptyText: {
        color: colors.textSecondary,
    }
});

export default ArtistDetailsScreen;
