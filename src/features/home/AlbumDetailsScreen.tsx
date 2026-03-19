import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getAlbumDetails } from '../../api/saavnApi';
import { SPACING } from '../../constants/theme';
import { useTheme } from '../../hooks/useTheme';
import { useQueueStore } from '../../store/useQueueStore';
import { Song } from '../../types';
import SongListItem from './components/SongListItem';

const AlbumDetailsScreen = () => {
    const navigation = useNavigation();
    const route = useRoute<any>();
    const { albumId, albumName, albumImage } = route.params;
    const [songs, setSongs] = useState<Song[]>([]);
    const [loading, setLoading] = useState(true);
    const { playSong } = useQueueStore();
    const colors = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    useEffect(() => {
        loadAlbumSongs();
    }, [albumId]);

    const loadAlbumSongs = async () => {
        setLoading(true);
        const results = await getAlbumDetails(albumId);
        setSongs(results);
        setLoading(false);
    };

    const imageUrl = albumImage?.[albumImage.length - 1]?.url || albumImage?.[0]?.url || '';

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={colors.white} />
                </TouchableOpacity>
                {imageUrl ? (
                     <Image source={{ uri: imageUrl }} style={styles.headerBackground} blurRadius={20} />
                ) : <View style={[styles.headerBackground, { backgroundColor: colors.surface }]} />}
                
                <View style={styles.headerContent}>
                    {imageUrl ? (
                        <Image source={{ uri: imageUrl }} style={styles.artistImage} />
                    ) : ( 
                        <View style={[styles.artistImage, { backgroundColor: colors.surface, justifyContent: 'center', alignItems: 'center' }]}>
                             <Ionicons name="disc" size={60} color={colors.textSecondary} />
                        </View>
                    )}
                    <Text style={styles.artistName}>{albumName}</Text>
                    <Text style={[styles.subtitle, { color: colors.white }]}>Album</Text>
                </View>
            </View>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={songs}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={{ padding: SPACING.m, paddingBottom: 100 }}
                    renderItem={({ item }) => (
                        <SongListItem song={item} onPress={() => playSong(item)} />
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
    header: {
        height: 250,
        position: 'relative',
        marginBottom: SPACING.m,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerBackground: {
        ...StyleSheet.absoluteFillObject,
        opacity: 0.5,
    },
    backButton: {
        position: 'absolute',
        top: SPACING.m,
        left: SPACING.m,
        zIndex: 10,
        padding: SPACING.s,
    },
    headerContent: {
        alignItems: 'center',
        zIndex: 1,
    },
    artistImage: {
        width: 140,
        height: 140,
        borderRadius: 12,
        marginBottom: SPACING.s,
        elevation: 5,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    artistName: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.white,
        textAlign: 'center',
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 5,
        marginHorizontal: SPACING.m,
    },
    subtitle: {
        fontSize: 14,
        marginTop: 4,
        opacity: 0.8
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    centered: {
        flex: 1,
        alignItems: 'center',
        marginTop: SPACING.xl,
    },
    emptyText: {
        color: colors.textSecondary,
    }
});

export default AlbumDetailsScreen;
