import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, ActivityIndicator, StatusBar, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Plus, BookOpen, Clock } from 'lucide-react-native';
import { theme } from '../styles/theme';
import api from '../services/api';

export default function Home({ navigation }) {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);

    useFocusEffect(
        useCallback(() => {
            loadBooks();
        }, [])
    );

    async function loadBooks() {
        setLoading(true);
        try {
            const response = await api.get('/estante');
            const activeBooks = response.data.filter(book => book.status !== 'Lido');
            setBooks(activeBooks);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    }

    const renderBook = ({ item }) => {
        const percent = Math.min(100, Math.max(0, ((item.pagina_atual || 0) / (item.total_paginas || 1)) * 100));
        
        return (
            <TouchableOpacity 
                style={styles.bookCard} 
                onPress={() => navigation.navigate('Details', { book: item })}
                activeOpacity={0.9}
            >
                <Image 
                    source={{ uri: item.url_capa }} 
                    style={styles.bookCover} 
                    resizeMode="cover"
                />
                <View style={styles.bookInfo}>
                    <View>
                        <Text style={styles.bookTitle} numberOfLines={2}>{item.titulo}</Text>
                        <View style={styles.statusBadge}>
                            {item.status === 'Lendo' ? <BookOpen size={12} color="#FFF" /> : <Clock size={12} color="#FFF" />}
                            <Text style={styles.statusText}>{item.status}</Text>
                        </View>
                    </View>
                    
                    <View>
                        <View style={styles.progressRow}>
                            <Text style={styles.progressText}>{Math.round(percent)}%</Text>
                            <Text style={styles.pagesText}>{item.pagina_atual} / {item.total_paginas}</Text>
                        </View>
                        <View style={styles.progressBarBg}>
                            <View style={[styles.progressBarFill, { width: `${percent}%` }]} />
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
            
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Minhas Leituras</Text>
                    <Text style={styles.subtitle}>Livros em andamento</Text>
                </View>
                <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('SearchBook')}>
                    <Plus color="#FFF" size={24} />
                </TouchableOpacity>
            </View>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={books}
                    keyExtractor={item => String(item.id)}
                    renderItem={renderBook}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={<RefreshControl refreshing={loading} onRefresh={loadBooks} />}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <BookOpen size={48} color="#CBD5E1" />
                            <Text style={styles.emptyText}>Você não está lendo nada agora.</Text>
                            <Text style={styles.emptySubText}>Clique no + para adicionar um livro.</Text>
                        </View>
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 25, paddingTop: 20, paddingBottom: 10 },
    greeting: { fontSize: 24, fontFamily: theme.fonts.title, color: '#0F172A' },
    subtitle: { fontSize: 14, color: '#64748B' },
    
    addBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center', shadowColor: theme.colors.primary, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },

    listContent: { padding: 25, paddingBottom: 100 },

    bookCard: { flexDirection: 'row', backgroundColor: '#FFF', borderRadius: 16, padding: 12, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
    bookCover: { width: 80, height: 120, borderRadius: 8, backgroundColor: '#E2E8F0' },
    bookInfo: { flex: 1, marginLeft: 15, justifyContent: 'space-between', paddingVertical: 4 },
    
    bookTitle: { fontSize: 16, fontFamily: theme.fonts.title, color: '#1E293B', marginBottom: 8 },
    
    statusBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', backgroundColor: theme.colors.primary, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, gap: 4 },
    statusText: { color: '#FFF', fontSize: 10, fontWeight: 'bold' },

    progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
    progressText: { fontSize: 12, fontWeight: 'bold', color: theme.colors.primary },
    pagesText: { fontSize: 12, color: '#94A3B8' },

    progressBarBg: { height: 6, backgroundColor: '#F1F5F9', borderRadius: 3, width: '100%' },
    progressBarFill: { height: '100%', backgroundColor: theme.colors.primary, borderRadius: 3 },

    emptyContainer: { alignItems: 'center', marginTop: 100 },
    emptyText: { marginTop: 15, fontSize: 16, color: '#64748B', fontFamily: theme.fonts.title },
    emptySubText: { marginTop: 5, fontSize: 14, color: '#94A3B8' }
});