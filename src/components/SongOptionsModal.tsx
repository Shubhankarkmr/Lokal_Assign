import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Alert, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { SPACING } from '../constants/theme';
import { useTheme } from '../hooks/useTheme';
import { useLibraryStore } from '../store/useLibraryStore';
import { useQueueStore } from '../store/useQueueStore';
import { useSongOptionsStore } from '../store/useSongOptionsStore';

const SongOptionsModal = () => {
    const { isVisible, song, closeOptions } = useSongOptionsStore();
    const { addToQueue, playSong } = useQueueStore();
    const { toggleFavorite, isFavorite, playlists, addToPlaylist, downloadSong, removeDownload, isDownloaded } = useLibraryStore();
    const colors = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const [showPlaylists, setShowPlaylists] = useState(false);

    // Reset state when modal closes
    React.useEffect(() => {
        if (!isVisible) setShowPlaylists(false);
    }, [isVisible]);

    if (!song) return null;

    const isFav = isFavorite(song.id);
    const isDownloadedSong = isDownloaded(song.id);
    const imageUrl = song.image?.[song.image.length - 1]?.url;
    const artistName = typeof song.primaryArtists === 'string' ? song.primaryArtists : song.primaryArtists?.[0]?.name;
    const duration = song.duration ? `${Math.floor(parseInt(song.duration) / 60)}:${(parseInt(song.duration) % 60).toString().padStart(2, '0')} mins` : '';

    const handleAction = (action: () => void) => {
        action();
        // Don't close immediately if showing playlists
    };

    const handleVideoPress = () => {
         // Logic to switch view
         setShowPlaylists(true);
    };

    const handleAddToPlaylist = (playlistId: string) => {
        if (song) {
            addToPlaylist(playlistId, song);
            Alert.alert('Success', 'Added to playlist');
            closeOptions();
            setShowPlaylists(false);
        }
    };

    const OptionItem = ({ icon, label, onPress }: { icon: any, label: string, onPress: () => void }) => (
        <TouchableOpacity style={styles.optionItem} onPress={onPress}>
            <Ionicons name={icon} size={24} color={colors.text} />
            <Text style={styles.optionLabel}>{label}</Text>
        </TouchableOpacity>
    );

    return (
        <Modal
            visible={isVisible}
            transparent
            animationType="slide"
            onRequestClose={closeOptions}
        >
            <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={closeOptions}>
                <TouchableWithoutFeedback>
                    <View style={styles.content}>
                        <View style={styles.handle} />
                        
                        <View style={styles.header}>
                            <Image source={{ uri: imageUrl }} style={styles.artwork} />
                            <View style={styles.headerInfo}>
                                <Text style={styles.title} numberOfLines={1}>{song.name}</Text>
                                <Text style={styles.subtitle} numberOfLines={1}>{artistName}  |  {duration}</Text>
                            </View>
                            <TouchableOpacity onPress={() => toggleFavorite(song)}>
                                <Ionicons 
                                    name={isFav ? "heart" : "heart-outline"} 
                                    size={28} 
                                    color={isFav ? colors.primary : colors.text} 
                                />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.divider} />

                        {showPlaylists ? (
                            <View style={{flex: 1}}>
                                <View style={styles.header}>
                                    <TouchableOpacity onPress={() => setShowPlaylists(false)}>
                                        <Ionicons name="arrow-back" size={24} color={colors.text} />
                                    </TouchableOpacity>
                                    <Text style={[styles.title, { marginLeft: SPACING.m }]}>Select Playlist</Text>
                                </View>
                                <ScrollView contentContainerStyle={styles.optionsList}>
                                    {playlists.length === 0 ? (
                                        <View style={{ padding: SPACING.m, alignItems: 'center' }}>
                                            <Text style={{ color: colors.textSecondary }}>No playlists found.</Text>
                                        </View>
                                    ) : (
                                        playlists.map(p => (
                                            <TouchableOpacity key={p.id} style={styles.optionItem} onPress={() => handleAddToPlaylist(p.id)}>
                                                <Ionicons name="musical-notes" size={24} color={colors.primary} />
                                                <Text style={styles.optionLabel}>{p.name}</Text>
                                            </TouchableOpacity>
                                        ))
                                    )}
                                </ScrollView>
                            </View>
                        ) : (
                        <ScrollView contentContainerStyle={styles.optionsList}>
                            <OptionItem 
                                icon="play-skip-forward-circle-outline" 
                                label="Play Next" 
                                onPress={() => { addToQueue(song); closeOptions(); }} 
                            />
                             <OptionItem 
                                icon="musical-notes-outline" 
                                label="Add to Playing Queue" 
                                onPress={() => { addToQueue(song); closeOptions(); }} 
                            />
                             <OptionItem 
                                icon="add-circle-outline" 
                                label="Add to Playlist" 
                                onPress={() => setShowPlaylists(true)} 
                            />
                            <OptionItem 
                                icon={isDownloadedSong ? "cloud-done" : "cloud-download-outline"} 
                                label={isDownloadedSong ? "Remove Download" : "Download"} 
                                onPress={() => handleAction(async () => {
                                     try {
                                        if (isDownloadedSong) {
                                            await removeDownload(song.id);
                                            Alert.alert("Removed", "Song removed from downloads");
                                        } else {
                                            Alert.alert("Downloading", "Download started...");
                                            await downloadSong(song);
                                            Alert.alert("Success", "Song downloaded");
                                        }
                                     } catch (e) {
                                         Alert.alert("Error", "Action failed");
                                     }
                                     closeOptions();
                                })}
                            />
                             <OptionItem 
                                icon="disc-outline" 
                                label="Go to Album" 
                                onPress={() => { console.log('Go to Album'); closeOptions(); }} 
                            />
                             <OptionItem 
                                icon="person-outline" 
                                label="Go to Artist" 
                                onPress={() => { console.log('Go to Artist'); closeOptions(); }} 
                            />
                             <OptionItem 
                                icon="information-circle-outline" 
                                label="Details" 
                                onPress={() => { console.log('Details'); closeOptions(); }} 
                            />
                             <OptionItem 
                                icon="call-outline" 
                                label="Set as Ringtone" 
                                onPress={() => { console.log('Set as Ringtone'); closeOptions(); }} 
                            />
                            <OptionItem 
                                icon="share-social-outline" 
                                label="Share" 
                                onPress={() => { console.log('Share'); closeOptions(); }} 
                            />
                             <OptionItem 
                                icon="trash-outline" 
                                label="Delete from Device" 
                                onPress={() => { console.log('Delete'); closeOptions(); }} 
                            />
                        </ScrollView>
                        )}
                    </View>
                </TouchableWithoutFeedback>
            </TouchableOpacity>
        </Modal>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    content: {
        backgroundColor: colors.background,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingTop: SPACING.s,
        maxHeight: '80%',
    },
    handle: {
        width: 40,
        height: 4,
        backgroundColor: colors.surface,
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: SPACING.m,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.m,
        marginBottom: SPACING.m,
    },
    artwork: {
        width: 50,
        height: 50,
        borderRadius: 8,
        backgroundColor: colors.surface,
    },
    headerInfo: {
        flex: 1,
        marginLeft: SPACING.m,
        marginRight: SPACING.m,
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.text,
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 12,
        color: colors.textSecondary,
    },
    divider: {
        height: 1,
        backgroundColor: colors.border,
        marginHorizontal: SPACING.m,
        marginBottom: SPACING.s,
    },
    optionsList: {
        paddingBottom: SPACING.l,
    },
    optionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.m,
        paddingHorizontal: SPACING.m,
    },
    optionLabel: {
        fontSize: 16,
        color: colors.text,
        marginLeft: SPACING.l,
    },
});

export default SongOptionsModal;
