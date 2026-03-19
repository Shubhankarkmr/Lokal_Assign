import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { searchSongs } from '../../api/saavnApi';
import { SPACING } from '../../constants/theme';
import { useTheme } from '../../hooks/useTheme';
import { useTranslation } from '../../hooks/useTranslation';
import { useQueueStore } from '../../store/useQueueStore';
import { useSearchStore } from '../../store/useSearchStore';
import { Song } from '../../types';
import SongListItem from '../home/components/SongListItem';

const SearchScreen = () => {
  const navigation = useNavigation();
  const t = useTranslation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const { playSong } = useQueueStore();
  const { history, addToHistory, removeFromHistory, clearHistory } = useSearchStore();
  const colors = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (query.trim().length > 2) {
        performSearch();
      } else {
          setResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const performSearch = async () => {
    setLoading(true);
    const songs = await searchSongs(query);
    setResults(songs);
    setLoading(false);
  };

  const handleSongPress = (song: Song) => {
    addToHistory(query);
    playSong(song);
  };

  const handleHistoryPress = (term: string) => {
      setQuery(term);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <TextInput
          style={styles.searchInput}
          placeholder={t.searchPlaceholder}
          placeholderTextColor={colors.textSecondary}
          value={query}
          onChangeText={setQuery}
          autoFocus
        />
        {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
                <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
        )}
      </View>

      {query.length === 0 ? (
          <View style={styles.historyContainer}>
              {history.length > 0 && (
                  <View style={styles.historyHeader}>
                      <Text style={styles.historyTitle}>{t.recentSearches}</Text>
                      <TouchableOpacity onPress={clearHistory}>
                          <Text style={styles.clearText}>{t.clear}</Text>
                      </TouchableOpacity>
                  </View>
              )}
              <FlatList
                  data={history}
                  keyExtractor={(item) => item}
                  renderItem={({ item }) => (
                      <TouchableOpacity style={styles.historyItem} onPress={() => handleHistoryPress(item)}>
                          <View style={styles.historyContent}>
                              <Ionicons name="time-outline" size={20} color={colors.textSecondary} />
                              <Text style={styles.historyText}>{item}</Text>
                          </View>
                          <TouchableOpacity onPress={() => removeFromHistory(item)}>
                              <Ionicons name="close" size={20} color={colors.textSecondary} />
                          </TouchableOpacity>
                      </TouchableOpacity>
                  )}
                  contentContainerStyle={styles.listContent}
              />
          </View>
      ) : loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <SongListItem song={item} onPress={() => handleSongPress(item)} />
          )}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="always"
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No results found</Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.m,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    marginRight: SPACING.m,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
    paddingVertical: SPACING.s,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: SPACING.m,
  },
  emptyContainer: {
      flex: 1,
      alignItems: 'center',
      marginTop: 50,
  },
  emptyText: {
      color: colors.textSecondary,
      fontSize: 16,
  },
  historyContainer: {
      flex: 1,
  },
  historyHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: SPACING.m,
      paddingTop: SPACING.m,
  },
  historyTitle: {
      fontSize: 16,
      fontWeight: 'bold',
      color: colors.text,
  },
  clearText: {
      fontSize: 14,
      color: colors.primary,
  },
  historyItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: SPACING.m,
      borderBottomWidth: 1,
      borderBottomColor: colors.surface,
  },
  historyContent: {
      flexDirection: 'row',
      alignItems: 'center',
  },
  historyText: {
      fontSize: 16,
      color: colors.text,
      marginLeft: SPACING.m,
  }
});

export default SearchScreen;
