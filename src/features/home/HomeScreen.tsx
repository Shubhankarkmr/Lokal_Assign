import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useColorScheme } from 'nativewind';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Platform, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getHomeData } from '../../api/saavnApi';
import { SPACING } from '../../constants/theme';
import { useTranslation } from '../../hooks/useTranslation';
import { useQueueStore } from '../../store/useQueueStore';
import { Song } from '../../types';
import ArtistAvatar from './components/ArtistAvatar';
import SongCard from './components/SongCard';
import SongListItem from './components/SongListItem';

const TABS = ['Suggested', 'Songs', 'Artists', 'Albums'];

const HomeScreen = () => {
    const navigation = useNavigation<any>();
    const t = useTranslation();
    const [activeTab, setActiveTab] = useState('Suggested');
    const [data, setData] = useState<{
        trending: Song[],
        newReleases: Song[],
        artists: Song[],
        moreSongs: Song[]
    } | null>(null);
    const [loading, setLoading] = useState(true);
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const { playSong, playPlaylist } = useQueueStore();
    const { colorScheme } = useColorScheme();
    const isDark = colorScheme === 'dark';

    // Define global dynamic styles
    const bgStyle = isDark ? '#0f172a' : '#ffffff';
    const textPrimary = isDark ? '#f8fafc' : '#0f172a';
    const textSecondary = isDark ? '#94a3b8' : '#64748b';
    
    // Legacy colors for components not yet fully migrated (if any) or simplified usage
    const colors = {
        primary: isDark ? '#06b6d4' : '#0891b2',
        background: isDark ? '#0f172a' : '#ffffff',
        surface: isDark ? '#1e293b' : '#f1f5f9',
        text: isDark ? '#f8fafc' : '#0f172a',
        textSecondary: isDark ? '#94a3b8' : '#64748b',
    };
    
    const styles = useMemo(() => createStyles(colors), [colors]);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        const homeData = await getHomeData();
        setData(homeData);
        setLoading(false);
    };

    const handleSongPress = (song: Song, contextList?: Song[]) => {
        if (contextList && contextList.length > 0) {
            const index = contextList.findIndex(s => s.id === song.id);
            if (index !== -1) {
                playPlaylist(contextList, index);
                return;
            }
        }
        playSong(song);
    };

    const renderHeader = () => (
        <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: 16,
            paddingVertical: 12,
            backgroundColor: bgStyle,
            width: '100%'
        }}>

            {/* LEFT: Logo */}
            <Text style={{
                color: '#22d3ee',
                fontSize: 24,
                fontWeight: 'bold',
                fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
                letterSpacing: -1
            }}>
                {"<music.pal />"}
            </Text>

            {/* RIGHT: Buttons Container */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
                {/* Search Button */}
                <TouchableOpacity onPress={() => navigation.navigate('Search')} className="p-2">
                    <Ionicons name="search" size={26} color={isDark ? "#f8fafc" : "#334155"} />
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderTabs = () => (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsContainer}>
            {TABS.map((tab) => {
                const tabKey = tab.toLowerCase().replace(' ', '') as keyof typeof t; // suggested, songs, artists, albums
                // Special case for 'Suggested' -> suggested, 'Trending Now' -> trendingNow if it was a tab
                // TABS are: 'Suggested', 'Songs', 'Artists', 'Albums'
                // camelCase keys: suggested, songs, artists, albums
                const label = t[tabKey] || tab;

                return (
                    <TouchableOpacity 
                        key={tab} 
                        style={[styles.tab, activeTab === tab && styles.activeTab]}
                        onPress={() => setActiveTab(tab)}
                    >
                        <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{label}</Text>
                    </TouchableOpacity>
                );
            })}
        </ScrollView>
    );

    const renderContent = () => {
        if (!data) return null;

        if (activeTab === 'Suggested') {
            return (
                <ScrollView 
                    style={{ backgroundColor: bgStyle, flex: 1 }}
                    contentContainerStyle={{ paddingBottom: 100 }}
                >
                    {/* Recently Played / Trending for Now */}
                    <View style={styles.section}>
                        <Text style={{ 
                            fontSize: 20, 
                            fontWeight: '700', 
                            marginBottom: SPACING.m, 
                            color: textPrimary 
                        }}>{t.trendingNow}</Text>
                        <FlatList
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            data={data.trending}
                            renderItem={({ item }) => <SongCard song={item} onPress={() => handleSongPress(item, data.trending)} />}
                            keyExtractor={(item) => item.id}
                            contentContainerStyle={styles.listContent}
                        />
                    </View>

                    {/* Artists */}
                    <View style={styles.section}>
                        <Text style={{ 
                            fontSize: 20, 
                            fontWeight: '700', 
                            marginBottom: SPACING.m, 
                            color: textPrimary 
                        }}>{t.popularArtists}</Text>
                        <FlatList
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            data={data.artists}
                            renderItem={({ item }) => {
                                const artistName = typeof item.primaryArtists === 'string' ? item.primaryArtists : item.primaryArtists?.[0]?.name;
                                const artistImage = item.image?.[1]?.url || '';
                                return <ArtistAvatar artist={{ name: artistName || 'Unknown', image: artistImage }} onPress={() => handleSongPress(item, data.artists)} />;
                            }}
                            keyExtractor={(item) => item.id}
                            contentContainerStyle={styles.listContent}
                        />
                    </View>

                    {/* New Releases */}
                    <View style={styles.section}>
                        <Text style={{ 
                            fontSize: 20, 
                            fontWeight: '700', 
                            marginBottom: SPACING.m, 
                            color: textPrimary 
                        }}>{t.newReleases}</Text>
                        {data.newReleases.map((song) => (
                            <SongListItem key={song.id} song={song} onPress={() => handleSongPress(song, data.newReleases)} />
                        ))}
                    </View>
                    
                     <View style={{ height: 100 }} />
                </ScrollView>
            );
        }

        if (activeTab === 'Songs') {
             // Merge lists for more content
             const allSongs = [...data.trending, ...data.newReleases, ...data.moreSongs].sort((a, b) => {
                 if (sortOrder === 'asc') {
                     return a.name.localeCompare(b.name);
                 } else {
                     return b.name.localeCompare(a.name);
                 }
             });

             return (
                 <View style={{ flex: 1 }}>
                     <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.m, marginBottom: SPACING.s }}>
                         <Text style={{ color: colors.text, fontWeight: 'bold' }}>{allSongs.length} {t.songs}</Text>
                         <TouchableOpacity onPress={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')} style={{ flexDirection: 'row', alignItems: 'center' }}>
                             <Text style={{ color: colors.primary, marginRight: 4 }}>{sortOrder === 'asc' ? t.ascending : t.descending}</Text>
                             <Ionicons name="swap-vertical" size={16} color={colors.primary} />
                         </TouchableOpacity>
                     </View>
                     <FlatList
                        key="songs-list"
                        data={allSongs}
                        contentContainerStyle={{ padding: SPACING.m, paddingBottom: 100 }}
                        keyExtractor={(item, index) => item.id + index}
                        renderItem={({ item }) => (
                             <SongListItem song={item} onPress={() => handleSongPress(item)} />
                        )}
                     />
                 </View>
             );
        }

        if (activeTab === 'Artists') {
             // Extract Artists from all songs
             const allSongs = [...data.trending, ...data.newReleases, ...data.artists];
             const uniqueArtistsMap = new Map();
             
             allSongs.forEach(song => {
                 const name = typeof song.primaryArtists === 'string' ? song.primaryArtists : song.primaryArtists?.[0]?.name;
                 const img = song.image?.[1]?.url;
                 if (name && img && !uniqueArtistsMap.has(name)) {
                     uniqueArtistsMap.set(name, { name, image: img, song: song });
                 }
             });
             
             const artists = Array.from(uniqueArtistsMap.values());

             return (
                 <FlatList
                    key="artists-grid-3" // Unique key for numColumns change
                    data={artists}
                    contentContainerStyle={{ padding: SPACING.m, paddingBottom: 100 }}
                    numColumns={3}
                    keyExtractor={(item) => item.name}
                    renderItem={({ item }) => (
                         <View style={{ marginBottom: SPACING.m, width: '33%', alignItems: 'center' }}>
                            <ArtistAvatar 
                                artist={item} 
                                onPress={() => navigation.navigate('ArtistDetails', { 
                                    artistName: item.name, 
                                    artistImage: item.image 
                                })} 
                            />
                         </View>
                    )}
                 />
             );
        }

        if (activeTab === 'Albums') {
             // Extract Albums
             const allSongs = [...data.trending, ...data.newReleases];
             const uniqueAlbumsMap = new Map();
             
             allSongs.forEach(song => {
                 if (song.album) {
                    if (!uniqueAlbumsMap.has(song.album.id)) {
                        // We need an image for the album, usually same as song
                        uniqueAlbumsMap.set(song.album.id, {
                            id: song.album.id,
                            name: song.album.name,
                            image: song.image,
                            primaryArtists: song.primaryArtists
                        });
                    }
                 }
             });

             const albums = Array.from(uniqueAlbumsMap.values());

             return (
                 <FlatList
                    key="albums-grid-2" // Unique key for numColumns change
                    data={albums}
                    contentContainerStyle={{ padding: SPACING.m, paddingBottom: 100 }}
                    numColumns={2}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                         <View style={{ marginBottom: SPACING.m, width: '50%', alignItems: 'center' }}>
                             <SongCard 
                                song={item as any} 
                                onPress={() => navigation.navigate('AlbumDetails', { 
                                    albumId: item.id,
                                    albumName: item.name,
                                    albumImage: item.image
                                })} 
                             /> 
                        </View>
                    )}
                 />
             );
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: bgStyle, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 }}>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={bgStyle} />
            
            {/* HEADER */}
            {renderHeader()}

            {/* MAIN CONTENT */}
            {renderTabs()}
            {renderContent()}
        </SafeAreaView>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: SPACING.m,
        paddingVertical: SPACING.m,
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logoText: {
       fontSize: 24,
       fontWeight: 'bold',
       color: colors.primary,
    },
    tabsContainer: {
        paddingHorizontal: SPACING.m,
        marginBottom: SPACING.m,
        flexGrow: 0,
    },
    tab: {
        marginRight: SPACING.l,
        paddingBottom: 4,
    },
    activeTab: {
        borderBottomWidth: 2,
        borderBottomColor: colors.primary,
    },
    tabText: {
        fontSize: 16,
        color: colors.textSecondary,
        fontWeight: '600',
    },
    activeTabText: {
        color: colors.text,
    },
    content: {
        flex: 1,
    },
    section: {
        marginBottom: SPACING.xl,
        paddingHorizontal: SPACING.m,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.text,
        marginBottom: SPACING.m,
    },
    listContent: {
        paddingRight: SPACING.m,
    }
});

export default HomeScreen;
