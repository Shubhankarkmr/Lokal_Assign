import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import React, { useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SPACING } from '../../constants/theme';
import { useTheme } from '../../hooks/useTheme';
import { useTranslation } from '../../hooks/useTranslation';
import { useSettingsStore } from '../../store/useSettingsStore';

const LANGUAGES = ['English', 'Spanish', 'French', 'Hindi', 'German'];

const SettingsScreen = () => {
    const { setColorScheme } = useColorScheme();
    const { theme, language, setTheme, setLanguage, clearCache } = useSettingsStore();
    const colors = useTheme();
    const t = useTranslation();
    const [isLangModalVisible, setLangModalVisible] = useState(false);

    const handleClearCache = () => {
        Alert.alert(
            t.clearCache,
            'Are you sure you want to clear search history and temporary data?', // You might want to translate this too later
            [
                { text: t.cancel, style: 'cancel' },
                { 
                    text: t.clear, 
                    style: 'destructive',
                    onPress: () => {
                        clearCache();
                        Alert.alert(t.success, t.cacheCleared);
                    }
                }
            ]
        );
    };

    const toggleTheme = (value: boolean) => {
        const newTheme = value ? 'dark' : 'light';
        setTheme(newTheme);
        setColorScheme(newTheme);
    };

    const renderItem = (icon: any, title: string, subtitle?: string, onPress?: () => void, rightElement?: React.ReactNode) => (
        <TouchableOpacity style={[styles.item, { borderBottomColor: colors.surface }]} onPress={onPress} disabled={!onPress}>
            <View style={styles.iconContainer}>
                 <Ionicons name={icon} size={24} color={colors.text} />
            </View>
            <View style={styles.infoContainer}>
                 <Text style={[styles.itemTitle, { color: colors.text }]}>{title}</Text>
                 {subtitle && <Text style={[styles.itemSubtitle, { color: colors.textSecondary }]}>{subtitle}</Text>}
            </View>
            {rightElement ? rightElement : (onPress && <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />)}
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
             <View style={[styles.header, { borderBottomColor: colors.border }]}>
                <Text style={[styles.title, { color: colors.text }]}>{t.settings}</Text>
            </View>
            
            <ScrollView contentContainerStyle={styles.content}>
                <Text style={[styles.sectionHeader, { color: colors.primary }]}>{t.general}</Text>
                {renderItem(
                    theme === 'dark' ? 'moon-outline' : 'sunny-outline', 
                    theme === 'dark' ? t.darkMode : t.lightMode, 
                    undefined, 
                    undefined,
                    <Switch 
                        value={theme === 'dark'} 
                        onValueChange={toggleTheme}
                        trackColor={{ false: '#767577', true: colors.primary }}
                    />
                )}
                {renderItem('language-outline', t.language, language, () => setLangModalVisible(true))}
                
                <Text style={[styles.sectionHeader, { color: colors.primary }]}>{t.storage}</Text>
                {renderItem('trash-outline', t.clearCache, t.freeUpSpace, handleClearCache)}
                
                <Text style={[styles.sectionHeader, { color: colors.primary }]}>{t.about}</Text>
                {renderItem('information-circle-outline', t.version, '1.0.0')}
            </ScrollView>

            <Modal
                visible={isLangModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setLangModalVisible(false)}
            >
                <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setLangModalVisible(false)}>
                    <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
                        <Text style={[styles.modalTitle, { color: colors.text }]}>{t.selectLanguage}</Text>
                        {LANGUAGES.map(lang => (
                            <TouchableOpacity 
                                key={lang} 
                                style={[
                                    styles.langItem, 
                                    language === lang && { backgroundColor: colors.surface } 
                                ]}
                                onPress={() => {
                                    setLanguage(lang);
                                    setLangModalVisible(false);
                                }}
                            >
                                <Text style={[
                                    styles.langText, 
                                    { color: colors.text },
                                    language === lang && { color: colors.primary, fontWeight: 'bold' }
                                ]}>
                                    {lang}
                                </Text>
                                {language === lang && <Ionicons name="checkmark" size={24} color={colors.primary} />}
                            </TouchableOpacity>
                        ))}
                    </View>
                </TouchableOpacity>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        padding: SPACING.m,
        borderBottomWidth: 1,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    content: {
        padding: SPACING.m,
    },
    sectionHeader: {
        fontSize: 14,
        fontWeight: 'bold',
        marginTop: SPACING.l,
        marginBottom: SPACING.s,
        textTransform: 'uppercase',
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.m,
        borderBottomWidth: 1,
    },
    iconContainer: {
        width: 40,
        alignItems: 'center',
    },
    infoContainer: {
        flex: 1,
    },
    itemTitle: {
        fontSize: 16,
    },
    itemSubtitle: {
        fontSize: 12,
        marginTop: 2,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: SPACING.l,
    },
    modalContent: {
        borderRadius: 12,
        padding: SPACING.m,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: SPACING.m,
        textAlign: 'center',
    },
    langItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: SPACING.m,
        paddingHorizontal: SPACING.m,
        borderRadius: 8,
    },
    langText: {
        fontSize: 16,
    }
});

export default SettingsScreen;
