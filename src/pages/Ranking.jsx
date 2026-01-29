import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, Image, FlatList, RefreshControl, StatusBar, Dimensions, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Trophy, Crown, Flame, Medal } from 'lucide-react-native';
import { theme } from '../styles/theme';
import api from '../services/api';

const { width } = Dimensions.get('window');

export default function Ranking() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    const podiumAnim = useRef(new Animated.Value(0)).current;
    const listAnim = useRef(new Animated.Value(50)).current;
    const listOpacity = useRef(new Animated.Value(0)).current;

    useFocusEffect(
        useCallback(() => {
            loadRanking();
        }, [])
    );

    async function loadRanking() {
        setLoading(true);
        try {
            const response = await api.get('/ranking');
            setUsers(response.data);
            startAnimations();
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    }

    function startAnimations() {
        podiumAnim.setValue(0);
        listAnim.setValue(50);
        listOpacity.setValue(0);

        Animated.parallel([
            Animated.spring(podiumAnim, {
                toValue: 1,
                friction: 6,
                tension: 40,
                useNativeDriver: true,
            }),
            Animated.stagger(100, [
                Animated.timing(listAnim, {
                    toValue: 0,
                    duration: 500,
                    easing: Easing.out(Easing.exp),
                    useNativeDriver: true,
                }),
                Animated.timing(listOpacity, {
                    toValue: 1,
                    duration: 500,
                    useNativeDriver: true,
                })
            ])
        ]).start();
    }

    const renderPodium = () => {
        if (users.length < 3) return null;
        const [first, second, third] = users;

        const scaleFirst = podiumAnim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] });
        const translateYSecond = podiumAnim.interpolate({ inputRange: [0, 1], outputRange: [100, 0] });
        const translateYThird = podiumAnim.interpolate({ inputRange: [0, 1], outputRange: [100, 0] });

        return (
            <View style={styles.headerContainer}>
                <View style={styles.podiumWrapper}>
                    
                    <Animated.View style={[styles.podiumColumn, { transform: [{ translateY: translateYSecond }] }]}>
                        <View style={styles.avatarWrapper}>
                            <Image source={{ uri: second.url_avatar }} style={[styles.avatarPodium, { borderColor: '#94A3B8' }]} />
                            <View style={[styles.badge, { backgroundColor: '#94A3B8' }]}>
                                <Text style={styles.badgeText}>2</Text>
                            </View>
                        </View>
                        <Text style={styles.namePodium} numberOfLines={1}>{second.nome_utilizador}</Text>
                        <View style={[styles.pedestal, { height: 80, backgroundColor: '#F1F5F9' }]}>
                            <Text style={styles.scorePodium}>{second.total_paginas}</Text>
                        </View>
                    </Animated.View>

                    <Animated.View style={[styles.podiumColumn, { zIndex: 10, transform: [{ scale: scaleFirst }] }]}>
                        <Crown size={36} color="#F59E0B" fill="#F59E0B" style={styles.crown} />
                        <View style={styles.avatarWrapper}>
                            <Image source={{ uri: first.url_avatar }} style={[styles.avatarFirst, { borderColor: '#F59E0B' }]} />
                            <View style={[styles.badgeFirst, { backgroundColor: '#F59E0B' }]}>
                                <Text style={styles.badgeTextFirst}>1</Text>
                            </View>
                        </View>
                        <Text style={styles.nameFirst} numberOfLines={1}>{first.nome_utilizador}</Text>
                        <View style={[styles.pedestal, styles.pedestalFirst]}>
                            <Trophy size={20} color="#FFF" style={{ marginBottom: 4 }} />
                            <Text style={styles.scoreFirst}>{first.total_paginas}</Text>
                        </View>
                    </Animated.View>

                    <Animated.View style={[styles.podiumColumn, { transform: [{ translateY: translateYThird }] }]}>
                        <View style={styles.avatarWrapper}>
                            <Image source={{ uri: third.url_avatar }} style={[styles.avatarPodium, { borderColor: '#B45309' }]} />
                            <View style={[styles.badge, { backgroundColor: '#B45309' }]}>
                                <Text style={styles.badgeText}>3</Text>
                            </View>
                        </View>
                        <Text style={styles.namePodium} numberOfLines={1}>{third.nome_utilizador}</Text>
                        <View style={[styles.pedestal, { height: 60, backgroundColor: '#F1F5F9' }]}>
                            <Text style={styles.scorePodium}>{third.total_paginas}</Text>
                        </View>
                    </Animated.View>

                </View>
            </View>
        );
    };

    const renderItem = ({ item, index }) => {
        if (users.length >= 3 && index < 3) return null;
        
        const rank = index + 1;
        const maxPages = users[0]?.total_paginas || 1;
        const percent = (item.total_paginas / maxPages) * 100;

        return (
            <Animated.View 
                style={[
                    styles.cardContainer, 
                    { 
                        opacity: listOpacity,
                        transform: [{ translateY: listAnim }] 
                    }
                ]}
            >
                <View style={styles.rankNumberBox}>
                    <Text style={styles.rankNumber}>{rank}</Text>
                </View>
                
                <Image source={{ uri: item.url_avatar }} style={styles.listAvatar} />
                
                <View style={styles.listContent}>
                    <View style={styles.listHeader}>
                        <Text style={styles.listName}>{item.nome_utilizador}</Text>
                        <View style={styles.fireBadge}>
                            <Text style={styles.listScore}>{item.total_paginas} pág</Text>
                        </View>
                    </View>
                    <View style={styles.progressBarBg}>
                         <View style={[styles.progressBarFill, { width: `${percent}%` }]} />
                    </View>
                </View>
            </Animated.View>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
            
            <View style={styles.topHeader}>
                <View>
                    <Text style={styles.screenSubtitle}>Campeonato</Text>
                    <Text style={styles.screenTitle}>Leaderboard</Text>
                </View>
                <View style={styles.iconBg}>
                    <Flame color={theme.colors.primary} size={24} fill={theme.colors.primary} />
                </View>
            </View>

            <FlatList
                data={users}
                keyExtractor={item => String(item.id)}
                ListHeaderComponent={renderPodium}
                renderItem={renderItem}
                contentContainerStyle={{ paddingBottom: 100 }}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={loadRanking} />}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={!loading && <Text style={styles.empty}>Convide amigos para competir!</Text>}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    
    topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 25, paddingTop: 60, paddingBottom: 10, backgroundColor: '#FFF' },
    screenSubtitle: { fontSize: 14, color: '#94A3B8', fontFamily: theme.fonts.title, letterSpacing: 1 },
    screenTitle: { fontSize: 28, color: '#0F172A', fontFamily: theme.fonts.title, fontWeight: 'bold' },
    iconBg: { backgroundColor: '#F1F5F9', padding: 10, borderRadius: 16 },

    headerContainer: { marginBottom: 25, marginTop: 10, paddingHorizontal: 10 },
    
    podiumWrapper: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 12, height: 260 },
    podiumColumn: { alignItems: 'center', width: width * 0.28, justifyContent: 'flex-end' },
    
    avatarWrapper: { position: 'relative', marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
    avatarPodium: { width: 60, height: 60, borderRadius: 30, borderWidth: 3, backgroundColor: '#FFF' },
    avatarFirst: { width: 85, height: 85, borderRadius: 42.5, borderWidth: 4, backgroundColor: '#FFF' },

    crown: { marginBottom: -15, zIndex: 20 },

    badge: { position: 'absolute', bottom: -5, alignSelf: 'center', width: 22, height: 22, borderRadius: 11, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#FFF' },
    badgeFirst: { position: 'absolute', bottom: -10, alignSelf: 'center', width: 30, height: 30, borderRadius: 15, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#FFF' },
    badgeText: { color: '#FFF', fontSize: 10, fontWeight: 'bold' },
    badgeTextFirst: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },

    namePodium: { color: '#64748B', fontSize: 12, marginBottom: 8, fontFamily: theme.fonts.title, textAlign: 'center' },
    nameFirst: { color: '#0F172A', fontSize: 15, marginBottom: 8, fontFamily: theme.fonts.title, fontWeight: 'bold', textAlign: 'center' },
    
    pedestal: { width: '100%', borderTopLeftRadius: 16, borderTopRightRadius: 16, justifyContent: 'center', alignItems: 'center' },
    pedestalFirst: { height: 110, backgroundColor: 'rgba(245, 158, 11, 0.15)', borderWidth: 1, borderColor: 'rgba(245, 158, 11, 0.2)' },
    
    scorePodium: { color: '#64748B', fontSize: 14, fontWeight: 'bold' },
    scoreFirst: { color: '#D97706', fontSize: 18, fontWeight: 'bold' },

    cardContainer: { 
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#FFFFFF', 
        marginHorizontal: 20, marginBottom: 15, 
        padding: 15, borderRadius: 20,
        shadowColor: '#64748B', shadowOpacity: 0.08, shadowRadius: 15, shadowOffset: { width: 0, height: 4 },
        elevation: 3,
        borderWidth: 1, borderColor: '#F1F5F9'
    },
    rankNumberBox: { width: 35, justifyContent: 'center', alignItems: 'center' },
    rankNumber: { color: '#94A3B8', fontSize: 18, fontFamily: theme.fonts.title, fontStyle: 'italic', fontWeight: 'bold' },
    
    listAvatar: { width: 48, height: 48, borderRadius: 24, marginHorizontal: 12, backgroundColor: '#F1F5F9' },
    
    listContent: { flex: 1 },
    listHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, alignItems: 'center' },
    listName: { color: '#0F172A', fontSize: 15, fontFamily: theme.fonts.title, fontWeight: '600' },
    
    fireBadge: { backgroundColor: '#F1F5F9', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
    listScore: { color: theme.colors.primary, fontSize: 12, fontWeight: 'bold' },

    progressBarBg: { height: 6, backgroundColor: '#F1F5F9', borderRadius: 3, width: '100%' },
    progressBarFill: { height: '100%', backgroundColor: theme.colors.primary, borderRadius: 3 },

    empty: { color: '#94A3B8', textAlign: 'center', marginTop: 50 }
});