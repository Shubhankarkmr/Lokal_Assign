import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import React from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING } from '../../constants/theme';
import { useLibraryStore } from '../../store/useLibraryStore';
import { useQueueStore } from '../../store/useQueueStore';
import { Song } from '../../types';
import SongListItem from '../home/components/SongListItem';

type RootStackParamList = {
  PlaylistDetail: { playlistId: string };
};

type PlaylistDetailRouteProp = RouteProp<RootStackParamList, 'PlaylistDetail'>;

const PlaylistDetailScreen = () => {
    const navigation = useNavigation();
    const route = useRoute<PlaylistDetailRouteProp>();
    const { playlistId } = route.params;
    const { playlists, removeFromPlaylist, deletePlaylist } = useLibraryStore();
    const { playSong, playPlaylist: playQueuePlaylist } = useQueueStore();

    const playlist = playlists.find(p => p.id === playlistId);

    if (!playlist) {
        return (
            <SafeAreaView style={styles.container}>
                <Text>Playlist not found</Text>
            </SafeAreaView>
        );
    }

    const handleSongPress = (song: Song) => {
        playSong(song);
    };
    
    const handlePlayAll = () => {
        if (playlist.songs.length > 0) {
            playQueuePlaylist(playlist.songs);
        }
    };

    const handleDeletePlaylist = () => {
        Alert.alert(
            'Delete Playlist',
            `Are you sure you want to delete "${playlist.name}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                { 
                    text: 'Delete', 
                    style: 'destructive',
                    onPress: () => {
                        deletePlaylist(playlistId);
                        navigation.goBack();
                    }
                }
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.title}>{playlist.name}</Text>
                <TouchableOpacity onPress={handleDeletePlaylist}>
                    <Ionicons name="trash-outline" size={24} color={COLORS.primary} />
                </TouchableOpacity>
            </View>
            
            <View style={styles.actionContainer}>
                <TouchableOpacity style={styles.playButton} onPress={handlePlayAll}>
                    <Ionicons name="play" size={20} color={COLORS.white} />
                    <Text style={styles.playButtonText}>Play All</Text>
                </TouchableOpacity>
            </View>
            
            <FlatList
                data={playlist.songs}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <SongListItem song={item} onPress={() => handleSongPress(item)} />
                )}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>Empty Playlist</Text>
                        <Text style={styles.subText}>Add songs from the player or search</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: SPACING.m,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    backButton: {
        marginRight: SPACING.m,
    },
    title: {
        flex: 1,
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    listContent: {
        padding: SPACING.m,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 100,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
        marginTop: SPACING.m,
    },
    subText: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginTop: SPACING.s,
    },
    actionContainer: {
        padding: SPACING.m,
        alignItems: 'center',
    },
    playButton: {
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.l,
        paddingVertical: SPACING.s,
        borderRadius: 24,
    },
    playButtonText: {
        color: COLORS.white,
        fontWeight: 'bold',
        marginLeft: SPACING.s,
    },
});

export default PlaylistDetailScreen;
