import React, { useState, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, StatusBar, RefreshControl, Dimensions, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { BookOpen, Star, TrendingUp, Award } from 'lucide-react-native';
import { theme } from '../styles/theme';
import api from '../services/api';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 3;
const SPACING = 15;
const BOOK_WIDTH = (width - (SPACING * (COLUMN_COUNT + 1))) / COLUMN_COUNT;

const BookItem = ({ item, index, scrollY, navigation }) => {
    const [imgError, setImgError] = useState(false);

    const inputRange = [-1, 0, (index * 100), (index * 100) + 500];
    const opacity = scrollY.interpolate({
        inputRange,
        outputRange: [1, 1, 1, 1], 
    });

    const fallbackImage = `https://ui-avatars.com/api/?name=${item.titulo}&background=random&color=fff&size=512&font-size=0.33`;
    const imageSource = (item.url_capa && !imgError) ? { uri: item.url_capa } : { uri: fallbackImage };

    return (
        <Animated.View style={[styles.bookWrapper, { opacity }]}>
            <TouchableOpacity 
                activeOpacity={0.8}
                onPress={() => navigation.navigate('Details', { book: item })}
            >
                <View style={styles.bookContainer}>
                    <Image 
                        source={imageSource} 
                        style={styles.cover} 
                        resizeMode="cover"
                        onError={() => setImgError(true)} 
                    />
                    
                    {item.avaliacao > 0 && (
                        <View style={styles.ratingBadge}>
                            <Star size={10} color="#FFD700" fill="#FFD700" />
                            <Text style={styles.ratingText}>{item.avaliacao}</Text>
                        </View>
                    )}
                </View>
                
                <View style={styles.shadowBase} />
            </TouchableOpacity>
        </Animated.View>
    );
};

export default function Bookshelf({ navigation }) {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ total: 0, pages: 0 });

    const scrollY = useRef(new Animated.Value(0)).current;

    useFocusEffect(
        useCallback(() => {
            loadReadBooks();
        }, [])
    );

    async function loadReadBooks() {
        setLoading(true);
        try {
            const response = await api.get('/estante');
            const readBooks = response.data.filter(book => book.status === 'Lido');
            
            const totalPages = readBooks.reduce((acc, book) => acc + (book.total_paginas || 0), 0);
            
            setBooks(readBooks);
            setStats({ total: readBooks.length, pages: totalPages });
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    }

    const renderHeader = () => (
        <View style={styles.statsContainer}>
            <View style={styles.statCard}>
                <View style={[styles.iconBox, { backgroundColor: '#ECFCCB' }]}>
                    <Award size={24} color={theme.colors.primary} />
                </View>
                <View>
                    <Text style={styles.statNumber}>{stats.total}</Text>
                    <Text style={styles.statLabel}>Livros Lidos</Text>
                </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.statCard}>
                <View style={[styles.iconBox, { backgroundColor: '#FEF3C7' }]}>
                    <BookOpen size={24} color="#F59E0B" />
                </View>
                <View>
                    <Text style={styles.statNumber}>{stats.pages}</Text>
                    <Text style={styles.statLabel}>Páginas Totais</Text>
                </View>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
            
            <SafeAreaView edges={['top']} style={styles.safeArea}>
                <View style={styles.topHeader}>
                    <View>
                        <Text style={styles.headerSubtitle}>Sua Coleção</Text>
                        <Text style={styles.headerTitle}>Galeria de Conquistas</Text>
                    </View>
                    <View style={styles.profileIcon}>
                        <TrendingUp color={theme.colors.primary} size={24} />
                    </View>
                </View>

                <Animated.FlatList
                    data={books}
                    keyExtractor={item => String(item.id)}
                    renderItem={({ item, index }) => (
                        <BookItem 
                            item={item} 
                            index={index} 
                            scrollY={scrollY} 
                            navigation={navigation} 
                        />
                    )}
                    numColumns={COLUMN_COUNT}
                    ListHeaderComponent={renderHeader}
                    contentContainerStyle={styles.gridContent}
                    columnWrapperStyle={styles.columnWrapper}
                    showsVerticalScrollIndicator={false}
                    refreshControl={<RefreshControl refreshing={loading} onRefresh={loadReadBooks} tintColor={theme.colors.primary} />}
                    onScroll={Animated.event(
                        [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                        { useNativeDriver: true }
                    )}
                    ListEmptyComponent={!loading && (
                        <View style={styles.emptyState}>
                            <Award size={60} color="#CBD5E1" />
                            <Text style={styles.emptyTitle}>Galeria Vazia</Text>
                            <Text style={styles.emptyText}>Termine sua primeira leitura para exibi-la aqui.</Text>
                        </View>
                    )}
                />
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    safeArea: { flex: 1 },

    topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 10 },
    headerSubtitle: { color: theme.colors.textSecondary, fontSize: 12, fontFamily: theme.fonts.title, letterSpacing: 1, textTransform: 'uppercase' },
    headerTitle: { color: theme.colors.text, fontSize: 22, fontFamily: theme.fonts.title, fontWeight: 'bold' },
    profileIcon: { backgroundColor: '#FFFFFF', padding: 10, borderRadius: 14, borderWidth: 1, borderColor: theme.colors.border },

    statsContainer: { 
        flexDirection: 'row', 
        backgroundColor: theme.colors.surface, 
        marginHorizontal: 20, 
        marginTop: 20, 
        marginBottom: 30,
        borderRadius: 20, 
        padding: 20,
        borderWidth: 1,
        borderColor: theme.colors.border,
        shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 4 },
        elevation: 2
    },
    statCard: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
    iconBox: { padding: 10, borderRadius: 12 },
    statNumber: { color: theme.colors.text, fontSize: 18, fontWeight: 'bold', fontFamily: theme.fonts.title },
    statLabel: { color: theme.colors.textSecondary, fontSize: 11 },
    divider: { width: 1, backgroundColor: theme.colors.border, marginHorizontal: 15 },

    gridContent: { paddingBottom: 100 },
    columnWrapper: { paddingHorizontal: SPACING, justifyContent: 'flex-start', gap: SPACING, marginBottom: 40 },

    bookWrapper: { width: BOOK_WIDTH },
    bookContainer: {
        width: BOOK_WIDTH,
        height: BOOK_WIDTH * 1.5,
        borderRadius: 8,
        backgroundColor: '#E2E8F0',
        shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, shadowOffset: { width: 2, height: 4 },
        elevation: 4,
        position: 'relative',
        overflow: 'hidden',
    },
    cover: { width: '100%', height: '100%' },
    
    ratingBadge: {
        position: 'absolute', bottom: 6, right: 6,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: 6, paddingVertical: 3,
        borderRadius: 6, gap: 4, zIndex: 3,
        shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }
    },
    ratingText: { color: theme.colors.text, fontSize: 10, fontWeight: 'bold' },

    shadowBase: {
        marginTop: 10,
        height: 6,
        width: '80%',
        alignSelf: 'center',
        backgroundColor: '#000',
        borderRadius: 100,
        opacity: 0.05,
    },

    emptyState: { alignItems: 'center', marginTop: 80 },
    emptyTitle: { color: theme.colors.text, fontSize: 20, fontFamily: theme.fonts.title, marginTop: 15 },
    emptyText: { color: theme.colors.textSecondary, fontSize: 14, marginTop: 5, textAlign: 'center', width: '70%' }
});