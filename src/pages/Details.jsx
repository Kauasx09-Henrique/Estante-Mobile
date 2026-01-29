import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Image, StatusBar, Alert, Dimensions, Modal, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Save, Star, BookOpen, CheckCircle, XCircle, Clock, Users, X, ChevronRight } from 'lucide-react-native';
import { theme } from '../styles/theme';
import api from '../services/api';

const { width } = Dimensions.get('window');

export default function Details({ route, navigation }) {
    const { book } = route.params;
    
    const [paginaAtual, setPaginaAtual] = useState(String(book.pagina_atual || 0));
    const [status, setStatus] = useState(book.status || 'Lendo');
    const [avaliacao, setAvaliacao] = useState(book.avaliacao || 0);
    const [imgError, setImgError] = useState(false);

    const [modalVisible, setModalVisible] = useState(false);
    const [friends, setFriends] = useState([]);
    const [loadingFriends, setLoadingFriends] = useState(false);
    const [creatingDuo, setCreatingDuo] = useState(false);

    const statusOptions = [
        { label: 'Lendo', icon: BookOpen, color: theme.colors.primary },
        { label: 'Lido', icon: CheckCircle, color: '#10B981' },
        { label: 'Quero Ler', icon: Clock, color: '#F59E0B' },
        { label: 'Abandonei', icon: XCircle, color: '#EF4444' }
    ];

    const fallbackImage = `https://ui-avatars.com/api/?name=${book.titulo}&background=random&color=fff&size=512&font-size=0.33`;
    const imageSource = (book.url_capa && !imgError) ? { uri: book.url_capa } : { uri: fallbackImage };
    const progress = Math.min(100, Math.max(0, (Number(paginaAtual) / book.total_paginas) * 100));

    async function handleUpdate() {
        if (Number(paginaAtual) > book.total_paginas) {
            return Alert.alert("Ops!", `O livro só tem ${book.total_paginas} páginas.`);
        }

        try {
            await api.put(`/estante/${book.id}`, {
                pagina_atual: Number(paginaAtual),
                status: status,
                avaliacao: avaliacao
            });
            navigation.goBack();
        } catch (err) {
            Alert.alert("Erro", "Não foi possível salvar as alterações.");
        }
    }

    async function openFriendSelector() {
        setModalVisible(true);
        setLoadingFriends(true);
        try {
            const response = await api.get('/amigos');
            setFriends(response.data);
        } catch (err) {
            console.log(err);
        } finally {
            setLoadingFriends(false);
        }
    }

    async function handleStartDuo(friendId) {
        setCreatingDuo(true);
        try {
            const response = await api.post('/duo', {
                amigo_id: friendId,
                livro_isbn: book.livro_isbn || book.isbn,
                titulo: book.titulo,
                url_capa: book.url_capa,
                total_paginas: book.total_paginas
            });
            
            setModalVisible(false);
            navigation.navigate('DuoReading', { id: response.data.id });
        } catch (err) {
            Alert.alert("Erro", "Não foi possível iniciar a leitura conjunta.");
        } finally {
            setCreatingDuo(false);
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
            
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
                    <ChevronLeft color="#0F172A" size={28} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Detalhes</Text>
                <TouchableOpacity onPress={handleUpdate} style={styles.iconBtn}>
                    <Save color={theme.colors.primary} size={24} />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                
                <View style={styles.bookHeader}>
                    <View style={styles.shadow}>
                        <Image 
                            source={imageSource} 
                            style={styles.cover} 
                            resizeMode="cover"
                            onError={() => setImgError(true)}
                        />
                    </View>
                    <Text style={styles.title}>{book.titulo}</Text>
                    <Text style={styles.subtitle}>{book.total_paginas} páginas • ISBN: {book.livro_isbn || book.isbn}</Text>
                </View>

                <TouchableOpacity style={styles.duoBtn} onPress={openFriendSelector}>
                    <View style={styles.duoIconBg}>
                        <Users size={20} color="#FFF" />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.duoTitle}>Ler com um Amigo</Text>
                        <Text style={styles.duoSubtitle}>Inicie um desafio de leitura conjunta</Text>
                    </View>
                    <ChevronRight size={20} color="#CBD5E1" />
                </TouchableOpacity>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Meu Progresso</Text>
                    
                    <View style={styles.progressRow}>
                        <View style={styles.inputWrapper}>
                            <TextInput 
                                style={styles.input}
                                keyboardType="numeric"
                                value={paginaAtual}
                                onChangeText={setPaginaAtual}
                                maxLength={5}
                            />
                            <Text style={styles.pageSuffix}>pág</Text>
                        </View>
                        <View style={styles.progressBarBg}>
                            <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
                        </View>
                        <Text style={styles.percentage}>{Math.round(progress)}%</Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Status da Leitura</Text>
                    <View style={styles.statusContainer}>
                        {statusOptions.map((opt) => {
                            const isSelected = status === opt.label;
                            return (
                                <TouchableOpacity 
                                    key={opt.label} 
                                    style={[
                                        styles.statusBtn, 
                                        isSelected && { backgroundColor: opt.color + '20', borderColor: opt.color }
                                    ]}
                                    onPress={() => setStatus(opt.label)}
                                >
                                    <opt.icon size={18} color={isSelected ? opt.color : '#94A3B8'} />
                                    <Text style={[styles.statusText, isSelected && { color: opt.color, fontWeight: 'bold' }]}>
                                        {opt.label}
                                    </Text>
                                </TouchableOpacity>
                            )
                        })}
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Minha Avaliação</Text>
                    <View style={styles.starsContainer}>
                        {[1, 2, 3, 4, 5].map((star) => (
                            <TouchableOpacity key={star} onPress={() => setAvaliacao(star)}>
                                <Star 
                                    size={36} 
                                    color={star <= avaliacao ? '#F59E0B' : '#E2E8F0'} 
                                    fill={star <= avaliacao ? '#F59E0B' : 'transparent'} 
                                />
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <TouchableOpacity style={styles.saveBtn} onPress={handleUpdate}>
                    <Text style={styles.saveBtnText}>SALVAR ALTERAÇÕES</Text>
                </TouchableOpacity>

            </ScrollView>

            <Modal animationType="slide" transparent={true} visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Escolha um Amigo</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <X size={24} color="#64748B" />
                            </TouchableOpacity>
                        </View>

                        {loadingFriends ? (
                            <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginVertical: 20 }} />
                        ) : (
                            <FlatList 
                                data={friends}
                                keyExtractor={item => String(item.id)}
                                contentContainerStyle={{ paddingBottom: 20 }}
                                ListEmptyComponent={<Text style={styles.emptyText}>Você ainda não adicionou amigos.</Text>}
                                renderItem={({ item }) => (
                                    <TouchableOpacity 
                                        style={styles.friendItem} 
                                        onPress={() => handleStartDuo(item.id)}
                                        disabled={creatingDuo}
                                    >
                                        <Image 
                                            source={{ uri: item.url_avatar || `https://ui-avatars.com/api/?name=${item.nome_utilizador}` }} 
                                            style={styles.friendAvatar} 
                                        />
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.friendName}>{item.nome_utilizador}</Text>
                                            <Text style={styles.friendEmail}>{item.email}</Text>
                                        </View>
                                        {creatingDuo ? <ActivityIndicator size="small" /> : <ChevronRight size={20} color="#CBD5E1" />}
                                    </TouchableOpacity>
                                )}
                            />
                        )}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    
    header: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        paddingHorizontal: 20, 
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9'
    },
    iconBtn: { padding: 5 },
    headerTitle: { fontSize: 16, fontFamily: theme.fonts.title, color: '#0F172A' },

    content: { padding: 25, paddingBottom: 50 },

    bookHeader: { alignItems: 'center', marginBottom: 25 },
    shadow: { 
        elevation: 10, 
        shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10, shadowOffset: { width: 0, height: 5 },
        backgroundColor: '#fff', borderRadius: 12
    },
    cover: { width: 140, height: 210, borderRadius: 12 },
    title: { fontSize: 22, fontFamily: theme.fonts.title, color: '#0F172A', textAlign: 'center', marginTop: 20, marginHorizontal: 20 },
    subtitle: { fontSize: 14, color: '#64748B', marginTop: 5 },

    duoBtn: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#F8FAFC',
        padding: 15, borderRadius: 16,
        borderWidth: 1, borderColor: '#E2E8F0',
        marginBottom: 25
    },
    duoIconBg: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: theme.colors.primary,
        justifyContent: 'center', alignItems: 'center',
        marginRight: 15
    },
    duoTitle: { fontSize: 16, fontFamily: theme.fonts.title, color: '#0F172A' },
    duoSubtitle: { fontSize: 12, color: '#64748B' },

    card: { backgroundColor: '#F8FAFC', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 25 },
    cardTitle: { fontSize: 14, fontFamily: theme.fonts.title, color: '#64748B', marginBottom: 15 },
    progressRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0', paddingHorizontal: 12, height: 50 },
    input: { fontSize: 18, fontFamily: theme.fonts.title, color: '#0F172A', minWidth: 30, textAlign: 'center' },
    pageSuffix: { color: '#94A3B8', fontSize: 12, marginLeft: 2 },
    progressBarBg: { flex: 1, height: 8, backgroundColor: '#E2E8F0', borderRadius: 4, marginHorizontal: 15 },
    progressBarFill: { height: 8, backgroundColor: theme.colors.primary, borderRadius: 4 },
    percentage: { fontSize: 16, fontFamily: theme.fonts.title, color: theme.colors.primary },

    section: { marginBottom: 25 },
    sectionLabel: { fontSize: 16, fontFamily: theme.fonts.title, color: '#0F172A', marginBottom: 15 },
    
    statusContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    statusBtn: { 
        flexDirection: 'row', alignItems: 'center', 
        paddingVertical: 8, paddingHorizontal: 16, 
        borderRadius: 20, borderWidth: 1, borderColor: '#E2E8F0', 
        backgroundColor: '#FFF'
    },
    statusText: { marginLeft: 6, fontSize: 14, color: '#64748B', fontFamily: theme.fonts.body },

    starsContainer: { flexDirection: 'row', gap: 10, justifyContent: 'center' },

    saveBtn: { 
        backgroundColor: theme.colors.primary, 
        paddingVertical: 18, 
        borderRadius: 16, 
        alignItems: 'center',
        shadowColor: theme.colors.primary, shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 },
        elevation: 5
    },
    saveBtnText: { color: '#FFF', fontSize: 16, fontFamily: theme.fonts.title, letterSpacing: 0.5 },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 25, maxHeight: '80%' },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    modalTitle: { fontSize: 18, fontFamily: theme.fonts.title, color: '#0F172A' },
    emptyText: { textAlign: 'center', color: '#94A3B8', marginTop: 20 },
    friendItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    friendAvatar: { width: 40, height: 40, borderRadius: 20, marginRight: 12 },
    friendName: { fontSize: 14, fontFamily: theme.fonts.title, color: '#0F172A' },
    friendEmail: { fontSize: 12, color: '#64748B' }
});