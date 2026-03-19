import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SPACING } from '../../constants/theme';
import { useTheme } from '../../hooks/useTheme';
import { useTranslation } from '../../hooks/useTranslation';
import { useLibraryStore } from '../../store/useLibraryStore';
import { useQueueStore } from '../../store/useQueueStore';
import { Song } from '../../types';
import SongListItem from '../home/components/SongListItem';

const FavoritesScreen = () => {
    const { favorites } = useLibraryStore();
    const { playSong } = useQueueStore();
    const colors = useTheme();
    const t = useTranslation();
    const styles = useMemo(() => createStyles(colors), [colors]);

    const handleSongPress = (song: Song) => {
        playSong(song);
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>{t.favorites}</Text>
            </View>
            
            <FlatList
                data={favorites}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <SongListItem song={item} onPress={() => handleSongPress(item)} />
                )}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="heart-outline" size={64} color={colors.textSecondary} />
                        <Text style={styles.emptyText}>No favorites yet</Text>
                        <Text style={styles.subText}>Like songs to see them here</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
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
});

export default FavoritesScreen;
