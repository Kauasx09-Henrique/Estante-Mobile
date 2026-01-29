import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, Modal, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Send, MessageCircle, Edit3, X, Check } from 'lucide-react-native';
import { theme } from '../styles/theme';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

export default function DuoReading({ route, navigation }) {
    const { id } = route.params;
    const { user } = useAuth();
    
    const [data, setData] = useState(null);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(true);
    
    const [modalVisible, setModalVisible] = useState(false);
    const [newPage, setNewPage] = useState('');
    const [updating, setUpdating] = useState(false);

    const flatListRef = useRef();

    useEffect(() => {
        loadDuoData();
        const interval = setInterval(loadDuoData, 5000); 
        return () => clearInterval(interval);
    }, []);

    async function loadDuoData() {
        try {
            const response = await api.get(`/duo/${id}`);
            setData(response.data);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    }

    async function handleSend() {
        if (!comment.trim()) return;
        try {
            await api.post(`/duo/${id}/comentarios`, { texto: comment });
            setComment('');
            loadDuoData();
        } catch (err) {
            console.log(err);
        }
    }

    async function handleUpdateProgress() {
        if (!newPage) return;
        setUpdating(true);
        try {
            await api.put(`/duo/${id}/progress`, { pagina_atual: Number(newPage) });
            setModalVisible(false);
            setNewPage('');
            loadDuoData();
        } catch (err) {
            console.log(err);
        } finally {
            setUpdating(false);
        }
    }

    if (loading || !data) return <View style={styles.loading}><ActivityIndicator color={theme.colors.primary} size="large"/></View>;

    const isUser1 = user.id === data.usuario_id_1;
    
    const myProgress = isUser1 ? data.paginas_user_1 : data.paginas_user_2;
    const friendProgress = isUser1 ? data.paginas_user_2 : data.paginas_user_1;
    
    const myPercent = Math.min(100, (myProgress / data.total_paginas) * 100);
    const friendPercent = Math.min(100, (friendProgress / data.total_paginas) * 100);

    const myAvatar = isUser1 ? data.avatar1 : data.avatar2;
    const friendAvatar = isUser1 ? data.avatar2 : data.avatar1;

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
                    <ChevronLeft color="#1E293B" size={26} />
                </TouchableOpacity>
                <Text style={styles.headerTitle} numberOfLines={1}>{data.titulo}</Text>
                <TouchableOpacity onPress={() => {
                    setNewPage(String(myProgress));
                    setModalVisible(true);
                }} style={styles.iconBtn}>
                    <Edit3 color={theme.colors.primary} size={24} />
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
                
                <View style={styles.vsCardWrapper}>
                    <View style={styles.vsCard}>
                        <View style={styles.bookContainer}>
                            <Image source={{ uri: data.url_capa }} style={styles.bookCover} />
                            <View style={styles.bookInfo}>
                                <Text style={styles.totalPages}>{data.total_paginas} PÁGINAS</Text>
                            </View>
                        </View>
                        
                        <View style={styles.barsContainer}>
                            <View style={styles.playerRow}>
                                <View style={{ flex: 1 }}>
                                    <View style={styles.nameRow}>
                                        <Text style={styles.playerName}>Eu</Text>
                                        <Text style={styles.playerStats}>{Math.round(myPercent)}%</Text>
                                    </View>
                                    <View style={styles.barBg}>
                                        <View style={[styles.barFill, { width: `${myPercent}%`, backgroundColor: theme.colors.primary }]} />
                                    </View>
                                    <Text style={styles.pageDetail}>{myProgress} de {data.total_paginas}</Text>
                                </View>
                                <Image 
                                    source={{ uri: myAvatar || user.avatar_url }} 
                                    style={[styles.avatarSmall, { borderColor: theme.colors.primary }]} 
                                />
                            </View>

                            <View style={styles.separator} />

                            <View style={styles.playerRow}>
                                <View style={{ flex: 1 }}>
                                    <View style={styles.nameRow}>
                                        <Text style={styles.playerName}>Amigo</Text>
                                        <Text style={styles.playerStats}>{Math.round(friendPercent)}%</Text>
                                    </View>
                                    <View style={styles.barBg}>
                                        <View style={[styles.barFill, { width: `${friendPercent}%`, backgroundColor: '#F59E0B' }]} />
                                    </View>
                                    <Text style={styles.pageDetail}>{friendProgress} de {data.total_paginas}</Text>
                                </View>
                                <Image 
                                    source={{ uri: friendAvatar || `https://ui-avatars.com/api/?name=Amigo&background=random` }} 
                                    style={[styles.avatarSmall, { borderColor: '#F59E0B' }]} 
                                />
                            </View>
                        </View>
                    </View>
                </View>

                <View style={styles.chatContainer}>
                    <View style={styles.chatHeader}>
                        <View style={styles.chatHeaderPill}>
                            <MessageCircle size={16} color="#64748B" />
                            <Text style={styles.chatTitle}>Chat ao Vivo</Text>
                        </View>
                    </View>

                    <FlatList
                        ref={flatListRef}
                        data={data.comentarios}
                        keyExtractor={item => String(item.id)}
                        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
                        showsVerticalScrollIndicator={false}
                        renderItem={({ item }) => {
                            const isMe = item.usuario_id === user.id;
                            return (
                                <View style={[styles.msgRow, isMe ? styles.msgRowMe : styles.msgRowFriend]}>
                                    {!isMe && <Image source={{ uri: item.url_avatar }} style={styles.msgAvatar} />}
                                    <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleFriend]}>
                                        <Text style={[styles.msgText, isMe && { color: '#FFF' }]}>{item.texto}</Text>
                                    </View>
                                </View>
                            )
                        }}
                        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20, paddingTop: 10 }}
                    />

                    <View style={styles.inputArea}>
                        <TextInput
                            style={styles.input}
                            placeholder="Digite uma mensagem..."
                            placeholderTextColor="#94A3B8"
                            value={comment}
                            onChangeText={setComment}
                        />
                        <TouchableOpacity onPress={handleSend} style={styles.sendBtn} activeOpacity={0.8}>
                            <Send size={20} color="#FFF" />
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>

            <Modal animationType="fade" transparent={true} visible={modalVisible}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Atualizar Leitura</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeModalBtn}>
                                <X size={20} color="#64748B" />
                            </TouchableOpacity>
                        </View>
                        
                        <Text style={styles.label}>Página atual</Text>
                        <View style={styles.inputContainer}>
                            <TextInput 
                                style={styles.modalInput} 
                                value={newPage} 
                                onChangeText={setNewPage} 
                                keyboardType="numeric"
                                autoFocus
                            />
                            <Text style={styles.inputSuffix}>/ {data.total_paginas}</Text>
                        </View>

                        <TouchableOpacity style={styles.saveBtn} onPress={handleUpdateProgress} disabled={updating}>
                            {updating ? <ActivityIndicator color="#FFF" /> : (
                                <>
                                    <Check size={20} color="#FFF" />
                                    <Text style={styles.saveBtnText}>Confirmar</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' },
    
    header: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        paddingHorizontal: 20, 
        paddingVertical: 15, 
        backgroundColor: '#F8FAFC' 
    },
    iconBtn: { padding: 8, backgroundColor: '#FFF', borderRadius: 12, elevation: 1 },
    headerTitle: { fontSize: 18, fontFamily: theme.fonts.title, color: '#1E293B', maxWidth: '65%' },
    
    vsCardWrapper: { paddingHorizontal: 20, marginBottom: 15, zIndex: 10 },
    vsCard: { 
        backgroundColor: '#FFFFFF', 
        borderRadius: 24, 
        padding: 20, 
        flexDirection: 'row', 
        alignItems: 'center',
        shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 15, shadowOffset: { width: 0, height: 8 },
        elevation: 6
    },
    bookContainer: { alignItems: 'center', marginRight: 20 },
    bookCover: { width: 70, height: 105, borderRadius: 10, backgroundColor: '#E2E8F0' },
    bookInfo: { marginTop: 8, backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
    totalPages: { fontSize: 9, fontWeight: 'bold', color: '#64748B' },

    barsContainer: { flex: 1, justifyContent: 'center' },
    playerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    nameRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
    playerName: { fontSize: 14, fontFamily: theme.fonts.title, color: '#1E293B' },
    playerStats: { fontSize: 12, fontWeight: 'bold', color: '#64748B' },
    
    barBg: { height: 12, backgroundColor: '#F1F5F9', borderRadius: 6, overflow: 'hidden' },
    barFill: { height: '100%', borderRadius: 6 },
    pageDetail: { fontSize: 10, color: '#94A3B8', marginTop: 4, textAlign: 'right' },

    avatarSmall: { width: 42, height: 42, borderRadius: 21, borderWidth: 3 },
    separator: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 15 },

    chatContainer: { 
        flex: 1, 
        backgroundColor: '#FFFFFF', 
        borderTopLeftRadius: 30, 
        borderTopRightRadius: 30,
        shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: -5 },
        elevation: 10,
        overflow: 'hidden'
    },
    chatHeader: { alignItems: 'center', paddingTop: 15, paddingBottom: 5 },
    chatHeaderPill: { 
        flexDirection: 'row', alignItems: 'center', gap: 6, 
        backgroundColor: '#F1F5F9', paddingVertical: 6, paddingHorizontal: 16, borderRadius: 20 
    },
    chatTitle: { fontSize: 12, color: '#64748B', fontWeight: 'bold' },

    msgRow: { flexDirection: 'row', marginBottom: 16, alignItems: 'flex-end' },
    msgRowMe: { justifyContent: 'flex-end' },
    msgRowFriend: { justifyContent: 'flex-start' },
    msgAvatar: { width: 32, height: 32, borderRadius: 16, marginRight: 8, marginBottom: 2 },
    bubble: { maxWidth: '78%', padding: 14, borderRadius: 20 },
    bubbleMe: { backgroundColor: theme.colors.primary, borderBottomRightRadius: 4 },
    bubbleFriend: { backgroundColor: '#F1F5F9', borderBottomLeftRadius: 4 },
    msgText: { fontSize: 15, color: '#334155', lineHeight: 22 },

    inputArea: { 
        flexDirection: 'row', 
        padding: 15, 
        paddingBottom: Platform.OS === 'ios' ? 25 : 15,
        backgroundColor: '#FFFFFF', 
        alignItems: 'center', 
        borderTopWidth: 1, 
        borderColor: '#F1F5F9' 
    },
    input: { 
        flex: 1, 
        backgroundColor: '#F8FAFC', 
        borderRadius: 24, 
        paddingHorizontal: 20, 
        paddingVertical: 12, 
        marginRight: 10, 
        color: '#0F172A',
        fontSize: 15,
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },
    sendBtn: { 
        backgroundColor: theme.colors.primary, 
        width: 48, 
        height: 48, 
        borderRadius: 24, 
        justifyContent: 'center', 
        alignItems: 'center',
        shadowColor: theme.colors.primary, shadowOpacity: 0.4, shadowRadius: 8, shadowOffset: { width: 0, height: 4 },
        elevation: 4
    },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.6)', justifyContent: 'center', padding: 25 },
    modalContent: { backgroundColor: '#FFF', borderRadius: 24, padding: 25, elevation: 10 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
    modalTitle: { fontSize: 20, fontFamily: theme.fonts.title, color: '#0F172A' },
    closeModalBtn: { padding: 5, backgroundColor: '#F1F5F9', borderRadius: 50 },
    label: { fontSize: 14, color: '#64748B', marginBottom: 10, marginLeft: 4 },
    inputContainer: { 
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#F8FAFC', borderRadius: 16, 
        paddingHorizontal: 20, height: 60, 
        borderWidth: 1, borderColor: '#E2E8F0'
    },
    modalInput: { flex: 1, fontSize: 24, fontFamily: theme.fonts.title, color: '#0F172A' },
    inputSuffix: { fontSize: 16, color: '#94A3B8', fontWeight: 'bold' },
    saveBtn: { 
        backgroundColor: theme.colors.primary, 
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', 
        padding: 18, borderRadius: 16, marginTop: 25,
        shadowColor: theme.colors.primary, shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 4 },
        elevation: 4
    },
    saveBtnText: { color: '#FFF', fontFamily: theme.fonts.title, fontSize: 16, marginLeft: 10 }
});