import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import { Alert, FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SPACING } from '../../constants/theme';
import { useTheme } from '../../hooks/useTheme';
import { useTranslation } from '../../hooks/useTranslation';
import { useLibraryStore } from '../../store/useLibraryStore';
import { Playlist } from '../../types';

const PlaylistsScreen = () => {
    const navigation = useNavigation<any>();
    const { playlists, createPlaylist } = useLibraryStore();
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [newPlaylistName, setNewPlaylistName] = useState('');
    const colors = useTheme();
    const t = useTranslation();
    const styles = useMemo(() => createStyles(colors), [colors]);

    const handleCreatePlaylist = () => {
        if (!newPlaylistName.trim()) {
            Alert.alert('Error', 'Please enter a playlist name');
            return;
        }
        createPlaylist(newPlaylistName);
        setNewPlaylistName('');
        setIsModalVisible(false);
    };

    const handlePlaylistPress = (playlist: Playlist) => {
        navigation.navigate('PlaylistDetail', { playlistId: playlist.id });
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>{t.playlists}</Text>
                <TouchableOpacity onPress={() => setIsModalVisible(true)}>
                    <Ionicons name="add" size={30} color={colors.primary} />
                </TouchableOpacity>
            </View>

            <FlatList
                data={playlists}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <TouchableOpacity style={styles.playlistItem} onPress={() => handlePlaylistPress(item)}>
                        <View style={styles.iconContainer}>
                             <Ionicons name="musical-notes" size={24} color={colors.primary} />
                        </View>
                        <View style={styles.infoContainer}>
                             <Text style={styles.playlistName}>{item.name}</Text>
                             <Text style={styles.songCount}>{item.songs.length} {t.songs}</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
                    </TouchableOpacity>
                )}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="musical-notes-outline" size={64} color={colors.textSecondary} />
                        <Text style={styles.emptyText}>No playlists yet</Text>
                        <Text style={styles.subText}>Create one to start your collection</Text>
                    </View>
                }
            />

            <Modal
                transparent
                visible={isModalVisible}
                animationType="fade"
                onRequestClose={() => setIsModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>New Playlist</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Playlist Name"
                            placeholderTextColor={colors.textSecondary}
                            value={newPlaylistName}
                            onChangeText={setNewPlaylistName}
                            autoFocus
                        />
                        <View style={styles.modalActions}>
                            <TouchableOpacity onPress={() => setIsModalVisible(false)} style={styles.button}>
                                <Text style={styles.buttonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={handleCreatePlaylist} style={[styles.button, styles.primaryButton]}>
                                <Text style={[styles.buttonText, styles.primaryButtonText]}>Create</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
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
        padding: SPACING.m,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.text,
    },
    listContent: {
        padding: SPACING.m,
    },
    playlistItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.m,
        borderBottomWidth: 1,
        borderBottomColor: colors.surface,
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: 8,
        backgroundColor: colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },
    infoContainer: {
        flex: 1,
        marginLeft: SPACING.m,
    },
    playlistName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
    },
    songCount: {
        fontSize: 12,
        color: colors.textSecondary,
        marginTop: 4,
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
        color: colors.text,
        marginTop: SPACING.m,
    },
    subText: {
        fontSize: 14,
        color: colors.textSecondary,
        marginTop: SPACING.s,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '80%',
        backgroundColor: colors.background,
        borderRadius: 12,
        padding: SPACING.l,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.text,
        marginBottom: SPACING.m,
    },
    input: {
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        paddingVertical: SPACING.s,
        color: colors.text,
        marginBottom: SPACING.l,
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    button: {
        paddingHorizontal: SPACING.m,
        paddingVertical: SPACING.s,
    },
    primaryButton: {
        backgroundColor: colors.primary,
        borderRadius: 4,
        marginLeft: SPACING.s,
    },
    buttonText: {
        color: colors.text,
        fontWeight: '600',
    },
    primaryButtonText: {
        color: colors.white,
    },
});

export default PlaylistsScreen;
